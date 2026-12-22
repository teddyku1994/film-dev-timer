import { describe, expect, it } from 'vitest';

import { agitationBrief, agitationRanges, describeAgitation, intervalsOf, type Agitation } from './agitation';

const pattern = (initialSeconds: number, restSeconds: number, agitateSeconds: number): Agitation => ({
  initialSeconds,
  restSeconds,
  agitateSeconds,
});
const step = (seconds: number, agitation: Agitation) => ({ seconds, agitation });
const shape = (seconds: number, agitation: Agitation) =>
  intervalsOf(step(seconds, agitation)).map(({ kind, start, end }) => `${kind} ${start}-${end}`);
const words = (seconds: number, agitation: Agitation) => describeAgitation(step(seconds, agitation), agitation);

describe('Developer 11:00, agitate 1:00, then rest 0:25 and agitate 0:05', () => {
  const usual = pattern(60, 25, 5);

  it('is a first minute and twenty rounds, the last from 10:55 to 11:00', () => {
    const rounds = Array.from({ length: 20 }, (_, round) => 60 + round * 30);
    expect(shape(660, usual)).toEqual([
      'agitate 0-60',
      ...rounds.flatMap((at) => [`rest ${at}-${at + 25}`, `agitate ${at + 25}-${at + 30}`]),
    ]);
    expect(shape(660, usual).at(-1)).toBe('agitate 655-660');
  });

  it('reads as the user would say it', () => {
    expect(words(660, usual)).toBe('Agitate 1:00, then rest 0:25 and agitate 0:05, 20 times');
    expect(agitationBrief(step(660, usual), usual)).toBe('Agitate 1:00, then 0:05 every 0:30');
  });
});

it.each([
  ['shorter than the first agitation', 40, pattern(60, 25, 5), ['agitate 0-40'], 'Agitate for the whole step'],
  ['as long as the first agitation', 60, pattern(60, 25, 5), ['agitate 0-60'], 'Agitate for the whole step'],
  [
    'ending in a rest',
    100,
    pattern(60, 25, 5),
    ['agitate 0-60', 'rest 60-85', 'agitate 85-90', 'rest 90-100'],
    'Agitate 1:00, then rest 0:25 and agitate 0:05, 2 times. The end of the step cuts the last round short',
  ],
  [
    'ending in an agitation',
    88,
    pattern(60, 25, 5),
    ['agitate 0-60', 'rest 60-85', 'agitate 85-88'],
    'Agitate 1:00, then rest 0:25 and agitate 0:05, once. The end of the step cuts the last round short',
  ],
  [
    'ending before the second agitation',
    80,
    pattern(60, 25, 5),
    ['agitate 0-60', 'rest 60-80'],
    'Agitate 1:00, then rest to the end',
  ],
  ['that then stands', 100, pattern(60, 25, 0), ['agitate 0-60', 'rest 60-100'], 'Agitate 1:00, then rest to the end'],
  [
    'starting with a rest',
    60,
    pattern(0, 25, 5),
    ['rest 0-25', 'agitate 25-30', 'rest 30-55', 'agitate 55-60'],
    'Rest 0:25 and agitate 0:05, 2 times',
  ],
])('a step %s', (_, seconds, agitation, intervals, summary) => {
  expect(shape(seconds, agitation)).toEqual(intervals);
  expect(words(seconds, agitation)).toBe(summary);
});

it('has no intervals without agitation', () => {
  expect(intervalsOf({ seconds: 60, agitation: null })).toEqual([]);
});

it('covers the whole step without holes, whatever the pattern', () => {
  for (const seconds of [1, 2, 7, 61, 600]) {
    for (const initial of [0, 1, 5, 60]) {
      for (const [rest, agitate] of [
        [1, 1],
        [2, 0],
        [25, 5],
        [1000, 3],
        [3, 1000],
      ]) {
        if (initial === 0 && agitate === 0) continue;
        const intervals = intervalsOf(step(seconds, pattern(initial, rest, agitate)));
        expect(intervals[0].start).toBe(0);
        expect(intervals.at(-1)!.end).toBe(seconds);
        intervals.slice(1).forEach(({ start, kind }, index) => {
          expect(start).toBe(intervals[index].end);
          expect(kind).not.toBe(intervals[index].kind);
        });
      }
    }
  }
});

it('does not let both agitation times be zero', () => {
  expect(agitationRanges(pattern(60, 25, 5)).initialSeconds.min).toBe(0);
  expect(agitationRanges(pattern(60, 25, 0)).initialSeconds.min).toBe(1);
  expect(agitationRanges(pattern(0, 25, 5)).agitateSeconds.min).toBe(1);
});
