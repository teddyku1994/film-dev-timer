import { expect, it } from 'vitest';
import { entryTitle, timelineOf, totalSeconds } from './timeline';

const steps = (...durations: number[]) => durations.map((seconds) => ({ seconds, agitation: null }));

it('puts time to pour between steps, but not before the first or after the last', () => {
  expect(timelineOf({ gapSeconds: 20, steps: steps(60, 10, 30) })).toEqual([
    { kind: 'step', step: 0, begin: 0, seconds: 60, intervals: [] },
    { kind: 'gap', next: 1, begin: 60, seconds: 20 },
    { kind: 'step', step: 1, begin: 80, seconds: 10, intervals: [] },
    { kind: 'gap', next: 2, begin: 90, seconds: 20 },
    { kind: 'step', step: 2, begin: 110, seconds: 30, intervals: [] },
  ]);
});

it('runs one step straight into the next when there is no time to pour', () => {
  expect(timelineOf({ gapSeconds: 0, steps: steps(60, 10) })).toEqual([
    { kind: 'step', step: 0, begin: 0, seconds: 60, intervals: [] },
    { kind: 'step', step: 1, begin: 60, seconds: 10, intervals: [] },
  ]);
});

it('counts pouring in the total', () => {
  expect(totalSeconds({ gapSeconds: 20, steps: steps(60, 10, 30) })).toBe(140);
  expect(totalSeconds({ gapSeconds: 20, steps: steps(60) })).toBe(60);
  expect(totalSeconds({ gapSeconds: 20, steps: [] })).toBe(0);
});

it('says what to pour, also for steps without a name', () => {
  const film = {
    id: 'f',
    name: '',
    gapSeconds: 5,
    steps: [
      { id: 'a', name: 'Developer', seconds: 9, agitation: null },
      { id: 'b', name: ' ', seconds: 9, agitation: null },
    ],
  };
  expect(timelineOf(film).map((entry) => entryTitle(film, entry))).toEqual([
    'Developer',
    'Pour out Developer, pour in Step 2',
    'Step 2',
  ]);
});
