import { describe, expect, it } from 'vitest';
import type { Profile } from './profile';
import { positionAt, reduce, settle, type Run, type RunAction } from './run';

/** Developer 0 to 60, pour to 80, Stop bath to 90, pour to 110, Fixer to 140. */
const film: Profile = {
  id: 'film',
  name: 'Test film',
  gapSeconds: 20,
  steps: [
    { id: 'a', name: 'Developer', seconds: 60, agitation: null },
    { id: 'b', name: 'Stop bath', seconds: 10, agitation: null },
    { id: 'c', name: 'Fixer', seconds: 30, agitation: null },
  ],
};
const START = 1_000_000;
const at = (seconds: number) => START + seconds * 1000;
const running: Run = { profile: film, kind: 'running', startedAt: START };

const act = (run: Run | null, type: Exclude<RunAction['type'], 'start'>, now: number) =>
  reduce(run, { type }, now);

/** For example "running gap 1, 5 of 20 s". */
function where(run: Run | null, now: number) {
  if (!run) return 'no run';
  const position = positionAt(run, now);
  if (position.phase === 'done') return 'done';
  const { entry } = position;
  const place = entry.kind === 'step' ? `step ${entry.step}` : `gap ${entry.next}`;
  return `${position.phase} ${place}, ${position.elapsed / 1000} of ${(position.elapsed + position.remaining) / 1000} s`;
}

describe('positionAt', () => {
  it.each([
    [0, 'running step 0, 0 of 60 s'],
    [59.999, 'running step 0, 59.999 of 60 s'],
    [60, 'running gap 1, 0 of 20 s'],
    [79.999, 'running gap 1, 19.999 of 20 s'],
    [80, 'running step 1, 0 of 10 s'],
    [90, 'running gap 2, 0 of 20 s'],
    [110, 'running step 2, 0 of 30 s'],
    [139.999, 'running step 2, 29.999 of 30 s'],
    [140, 'done'],
    [9999, 'done'],
  ])('at %d s', (seconds, expected) => {
    expect(where(running, at(seconds))).toBe(expected);
  });

  it('goes straight to the next step when there is no time to pour', () => {
    const tight: Run = { ...running, profile: { ...film, gapSeconds: 0 } };
    expect(where(tight, at(59.999))).toBe('running step 0, 59.999 of 60 s');
    expect(where(tight, at(60))).toBe('running step 1, 0 of 10 s');
  });

  it('stays at the start when the clock is set back', () => {
    expect(where(running, at(-3600))).toBe('running step 0, 0 of 60 s');
  });
});

describe('inside an agitation pattern', () => {
  /** Agitate to 20, rest to 45, agitate to 50, rest to the end at 60. */
  const agitation = { initialSeconds: 20, restSeconds: 25, agitateSeconds: 5 };
  const steps = film.steps.map((step) => (step.name === 'Developer' ? { ...step, agitation } : step));
  const agitated: Run = { ...running, profile: { ...film, steps } };
  const doing = (run: Run | null, now: number) => {
    const position = run && positionAt(run, now);
    if (!position || position.phase === 'done' || !position.interval) return 'nothing';
    return `${position.phase} ${position.interval.kind}, ${position.interval.remaining / 1000} s left`;
  };

  it.each([
    [0, 'running agitate, 20 s left'],
    [19.5, 'running agitate, 0.5 s left'],
    [20, 'running rest, 25 s left'],
    [45, 'running agitate, 5 s left'],
    [50, 'running rest, 10 s left'],
    [60, 'nothing'],
    [85, 'nothing'],
  ])('at %d s', (seconds, expected) => {
    expect(doing(agitated, at(seconds))).toBe(expected);
  });

  it.each([
    ['agitating', 47, 'agitate, 3 s left'],
    ['resting', 30, 'rest, 15 s left'],
  ])('pause and resume while %s keep the place', (_, seconds, expected) => {
    const paused = act(agitated, 'pause', at(seconds));
    expect(doing(paused, at(900))).toBe(`paused ${expected}`);
    expect(doing(act(paused, 'resume', at(900)), at(900))).toBe(`running ${expected}`);
  });

  it('restart step, start over and skip land at the right place in the pattern', () => {
    expect(doing(act(agitated, 'restart-step', at(47)), at(47))).toBe('running agitate, 20 s left');
    expect(doing(act(agitated, 'restart-step', at(65)), at(65))).toBe('running agitate, 20 s left');
    expect(doing(act(agitated, 'start-over', at(130)), at(130))).toBe('running agitate, 20 s left');
    expect(doing(act(agitated, 'skip', at(47)), at(47))).toBe('nothing');
  });
});

describe('reduce', () => {
  it('starts at once with the film as it is now', () => {
    expect(reduce(null, { type: 'start', profile: film }, START)).toEqual(running);
  });

  it.each([
    ['a step', 52],
    ['a countdown', 57],
    ['a gap', 65],
  ])('pauses and resumes in %s with the time that was left', (_, seconds) => {
    const paused = act(running, 'pause', at(seconds));
    expect(where(paused, at(5000))).toBe(where(running, at(seconds)).replace('running', 'paused'));
    const resumed = act(paused, 'resume', at(5000));
    expect(where(resumed, at(5000))).toBe(where(running, at(seconds)));
    expect(where(resumed, at(5001))).toBe(where(running, at(seconds + 1)));
  });

  it.each([
    ['a step goes to its pour', 30, 'running gap 1, 0 of 20 s'],
    ['a pour starts the next step', 65, 'running step 1, 0 of 10 s'],
    ['the last step finishes the run', 120, 'done'],
  ])('skip in %s', (_, seconds, expected) => {
    expect(where(act(running, 'skip', at(seconds)), at(seconds))).toBe(expected);
    const paused = act(running, 'pause', at(seconds));
    expect(where(act(paused, 'skip', at(500)), at(500))).toBe(expected);
  });

  it.each([
    ['a step repeats it', 85, 'running step 1, 0 of 10 s'],
    ['a pour repeats the step that just finished', 95, 'running step 1, 0 of 10 s'],
    ['the first step repeats it', 30, 'running step 0, 0 of 60 s'],
  ])('restart step in %s', (_, seconds, expected) => {
    expect(where(act(running, 'restart-step', at(seconds)), at(seconds))).toBe(expected);
    const paused = act(running, 'pause', at(seconds));
    expect(where(act(paused, 'restart-step', at(500)), at(500))).toBe(expected);
  });

  it('restart step goes back to the start of the step from pouring out early and from pouring in', () => {
    const early: Run = { ...running, profile: { ...film, pourOutSeconds: 15 } };
    // Stop bath 80 to 85, out to 90, in to 110.
    expect(where(early, at(87))).toBe('running gap 2, 2 of 5 s');
    for (const seconds of [82, 87, 95]) {
      expect(where(act(early, 'restart-step', at(seconds)), at(seconds))).toBe('running step 1, 0 of 5 s');
    }
  });

  it('starts over from anywhere with the same film, also when paused or finished', () => {
    const again = { profile: film, kind: 'running', startedAt: at(500) };
    expect(act(running, 'start-over', at(500))).toEqual(again);
    expect(act(act(running, 'pause', at(65)), 'start-over', at(500))).toEqual(again);
    expect(act({ profile: film, kind: 'done' }, 'start-over', at(500))).toEqual(again);
  });

  it('ends on stop', () => {
    expect(act(running, 'stop', at(5))).toBeNull();
  });

  it('returns the same run when an action does not apply', () => {
    expect(act(running, 'resume', at(5))).toBe(running);
    const paused = act(running, 'pause', at(5));
    expect(act(paused, 'pause', at(9))).toBe(paused);
    const done: Run = { profile: film, kind: 'done' };
    for (const type of ['pause', 'resume', 'skip', 'restart-step'] as const) {
      expect(act(done, type, at(9))).toBe(done);
    }
    expect(act(null, 'start-over', at(9))).toBeNull();
  });

  it('treats a run whose time is up as finished', () => {
    expect(act(running, 'pause', at(200))).toEqual({ profile: film, kind: 'done' });
    expect(act(running, 'skip', at(200))).toEqual({ profile: film, kind: 'done' });
  });
});

it('settle records the end of a run and leaves any other run alone', () => {
  expect(settle(running, at(139))).toBe(running);
  expect(settle(running, at(140))).toEqual({ profile: film, kind: 'done' });
});
