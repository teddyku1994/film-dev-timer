import { describe, expect, it } from 'vitest';
import type { Profile, Step } from './profile';
import { backTarget, positionAt, reduce, segmentsOf, type Run } from './run';

const step = (name: string, seconds: number, start: Step['start'] = 'auto'): Step => ({
  id: name,
  name,
  seconds,
  start,
});

const film: Profile = {
  id: 'film',
  name: 'Test film',
  steps: [step('Developer', 60), step('Stop', 10), step('Fixer', 30, 'tap'), step('Wash', 20)],
};

const T0 = 1_000_000;
const opened = reduce(null, { type: 'open', profile: film }, T0);
const started = reduce(opened, { type: 'start' }, T0)!;
const at = (run: Run | null, seconds: number) => positionAt(run!, T0 + seconds * 1000);

describe('segmentsOf', () => {
  it('starts a new segment at each tap step and ignores the setting on the first step', () => {
    const segments = segmentsOf([step('A', 1, 'tap'), step('B', 1), step('C', 1, 'tap')]);
    expect(segments.map(({ first, steps, end }) => [first, steps.length, end])).toEqual([
      [0, 2, 'waiting'],
      [2, 1, 'finished'],
    ]);
  });
});

describe('positionAt', () => {
  it('waits at the first step until the user starts', () => {
    expect(at(opened, 500)).toEqual({ phase: 'waiting', step: 0 });
  });

  it.each([
    [0, 0, 60_000],
    [59.999, 0, 1],
    [60, 1, 10_000],
    [69.5, 1, 500],
  ])('at %s s is in step %i with %i ms left', (seconds, index, remaining) => {
    expect(at(started, seconds)).toMatchObject({ phase: 'running', step: index, remaining });
  });

  it('waits before a tap step however late it is read', () => {
    expect(at(started, 70)).toEqual({ phase: 'waiting', step: 2 });
    expect(at(started, 86_400)).toEqual({ phase: 'waiting', step: 2 });
  });

  it('is done once the last segment has run out', () => {
    const last = reduce(started, { type: 'start' }, T0 + 100_000);
    expect(at(last, 149)).toMatchObject({ phase: 'running', step: 3, remaining: 1000 });
    expect(at(last, 150)).toEqual({ phase: 'done' });
  });

  it('holds at the start when the clock is set back', () => {
    expect(at(started, -3600)).toMatchObject({ phase: 'running', step: 0, remaining: 60_000 });
  });
});

describe('reduce', () => {
  it('keeps the remaining time through a pause of any length', () => {
    const paused = reduce(started, { type: 'pause' }, T0 + 20_000);
    expect(at(paused, 5000)).toMatchObject({ phase: 'paused', step: 0, remaining: 40_000 });
    const resumed = reduce(paused, { type: 'resume' }, T0 + 5_000_000);
    expect(at(resumed, 5010)).toMatchObject({ phase: 'running', step: 0, remaining: 30_000 });
  });

  it('skips to the next automatic step at its full time', () => {
    const skipped = reduce(started, { type: 'skip' }, T0 + 5000);
    expect(at(skipped, 5)).toMatchObject({ phase: 'running', step: 1, remaining: 10_000 });
  });

  it('skips into a wait when the next step needs a tap, and does not skip the wait', () => {
    const second = reduce(started, { type: 'skip' }, T0);
    const waiting = reduce(second, { type: 'skip' }, T0 + 1000);
    expect(at(waiting, 1)).toEqual({ phase: 'waiting', step: 2 });
    expect(reduce(waiting, { type: 'skip' }, T0 + 2000)).toBe(waiting);
  });

  it('finishes when the last step is skipped', () => {
    const last = reduce(started, { type: 'start' }, T0 + 70_000);
    const wash = reduce(last, { type: 'skip' }, T0 + 71_000);
    expect(at(wash, 71)).toMatchObject({ step: 3, remaining: 20_000 });
    expect(at(reduce(wash, { type: 'skip' }, T0 + 72_000), 72)).toEqual({ phase: 'done' });
  });

  it('stays paused when skipping or going back while paused', () => {
    const paused = reduce(started, { type: 'pause' }, T0 + 20_000);
    const skipped = reduce(paused, { type: 'skip' }, T0 + 30_000);
    expect(at(skipped, 99)).toMatchObject({ phase: 'paused', step: 1, remaining: 10_000 });
    const back = reduce(skipped, { type: 'back' }, T0 + 40_000);
    expect(at(back, 99)).toMatchObject({ phase: 'paused', step: 0, remaining: 60_000 });
  });

  it('restarts the step late in it and returns to the previous step early in it', () => {
    const late = reduce(started, { type: 'back' }, T0 + 66_000);
    expect(at(late, 66)).toMatchObject({ step: 1, remaining: 10_000 });
    const early = reduce(started, { type: 'back' }, T0 + 62_000);
    expect(at(early, 62)).toMatchObject({ step: 0, remaining: 60_000 });
  });

  it('goes back across a wait to the step before it', () => {
    const now = T0 + 90_000;
    expect(backTarget(started, now)).toBe(1);
    expect(at(reduce(started, { type: 'back' }, now), 90)).toMatchObject({
      phase: 'running',
      step: 1,
      remaining: 10_000,
    });
  });

  it('treats a segment that ran out unseen as waiting', () => {
    const late = T0 + 500_000;
    expect(at(reduce(started, { type: 'pause' }, late), 500)).toEqual({ phase: 'waiting', step: 2 });
    expect(at(reduce(started, { type: 'start' }, late), 500)).toMatchObject({
      phase: 'running',
      step: 2,
      remaining: 30_000,
    });
  });

  it('ends on stop', () => {
    expect(reduce(started, { type: 'stop' }, T0)).toBeNull();
  });
});
