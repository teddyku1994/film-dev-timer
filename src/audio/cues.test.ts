import { describe, expect, it } from 'vitest';

import { timelineOf } from '../domain/timeline';
import { canJump, cueEnd, cuesFor, type Cue } from './cues';

const cuesOf = (gapSeconds: number, ...durations: number[]) =>
  cuesFor(timelineOf({ gapSeconds, steps: durations.map((seconds) => ({ seconds, agitation: null })) }));
const agitated = (seconds: number, initialSeconds: number, restSeconds: number, agitateSeconds: number) =>
  cuesFor(
    timelineOf({ gapSeconds: 0, steps: [{ seconds, agitation: { initialSeconds, restSeconds, agitateSeconds } }] }),
  );
const expectNoOverlap = (cues: Cue[]) =>
  cues.slice(1).forEach((cue, index) => expect(cue.at).toBeGreaterThan(cueEnd(cues[index])));
const shape = (cues: Cue[]) => cues.map(({ kind, at }) => `${kind}@${at}`);

describe('cuesFor', () => {
  it('counts down each step and each pour', () => {
    expect(shape(cuesOf(20, 60, 12))).toEqual([
      'next@0',
      'tick@50',
      'tick@51',
      'tick@52',
      'tick@53',
      'tick@54',
      'tick@55',
      'tick@56',
      'tick@57',
      'tick@58',
      'tick@59',
      'next@60',
      'tick@77',
      'tick@78',
      'tick@79',
      'next@80',
      'tick@82',
      'tick@83',
      'tick@84',
      'tick@85',
      'tick@86',
      'tick@87',
      'tick@88',
      'tick@89',
      'tick@90',
      'tick@91',
      'finished@92',
    ]);
  });

  it('goes straight to the next chime when there is no time to pour', () => {
    expect(shape(cuesOf(0, 5, 1, 2))).toEqual([
      'next@0',
      'tick@2',
      'tick@3',
      'tick@4',
      'next@5',
      'next@6',
      'finished@8',
    ]);
  });

  it('drops pour ticks that a short pour has no room for', () => {
    const pourSounds = (gap: number) => shape(cuesOf(gap, 1, 1)).slice(1, -2);
    expect(pourSounds(4)).toEqual(['next@1', 'tick@3', 'tick@4']);
    expect(pourSounds(3)).toEqual(['next@1', 'tick@3']);
    expect(pourSounds(2)).toEqual(['next@1']);
    expect(pourSounds(1)).toEqual(['next@1']);
  });

  it('counts down to pouring out early, then to the end of the step', () => {
    const steps = [60, 2].map((seconds) => ({ seconds, agitation: null }));
    expect(shape(cuesFor(timelineOf({ gapSeconds: 0, pourOutSeconds: 10, steps }))).slice(9)).toEqual([
      'tick@48',
      'tick@49',
      'next@50',
      'tick@57',
      'tick@58',
      'tick@59',
      'next@60',
      'finished@62',
    ]);
  });

  it('never overlaps two cues', () => {
    for (let gap = 0; gap <= 12; gap++) {
      expectNoOverlap(cuesOf(gap, 1, 2, 3, 4, 9, 10, 11, 12, 13, 1));
    }
  });
});

describe('agitation sounds', () => {
  it('follow the user example of 11:00 with 1:00, then 0:25 and 0:05', () => {
    const cues = shape(agitated(660, 60, 25, 5));
    expect(cues.slice(0, 6)).toEqual([
      'next@0',
      'agitate-start@0.75',
      'agitate-stop@60',
      'agitate-start@85',
      'agitate-stop@90',
      'agitate-start@115',
    ]);
    expect(cues.filter((cue) => cue.startsWith('agitate-start'))).toHaveLength(21);
    expect(cues.filter((cue) => cue.startsWith('agitate-stop'))).toHaveLength(20);
    expect(cues.slice(-12)).toEqual([
      'agitate-stop@630',
      'tick@650',
      'tick@651',
      'tick@652',
      'tick@653',
      'tick@654',
      'agitate-start@655',
      'tick@656',
      'tick@657',
      'tick@658',
      'tick@659',
      'finished@660',
    ]);
  });

  it('replace the tick on their second and leave the other ticks alone', () => {
    expect(shape(agitated(20, 5, 7, 3)).slice(2)).toEqual([
      'agitate-stop@5',
      'tick@10',
      'tick@11',
      'agitate-start@12',
      'tick@13',
      'tick@14',
      'agitate-stop@15',
      'tick@16',
      'tick@17',
      'tick@18',
      'tick@19',
      'finished@20',
    ]);
  });

  it('have no stop when agitation lasts to the end of the step', () => {
    expect(shape(agitated(5, 60, 25, 5))).toEqual([
      'next@0',
      'agitate-start@0.75',
      'tick@2',
      'tick@3',
      'tick@4',
      'finished@5',
    ]);
  });

  it('start with only the chime when the step begins with a rest', () => {
    expect(shape(agitated(40, 0, 25, 5)).slice(0, 3)).toEqual(['next@0', 'agitate-start@25', 'agitate-stop@30']);
  });

  it('drop the start sound when a one second agitation has no room for it after the chime', () => {
    expect(shape(agitated(30, 1, 15, 2)).slice(0, 3)).toEqual(['next@0', 'agitate-stop@1', 'agitate-start@16']);
  });

  // oxlint-disable-next-line vitest/expect-expect -- it does not look inside the if
  it('never overlap any other sound', () => {
    for (const seconds of [1, 2, 3, 5, 11, 12, 29, 61, 95]) {
      for (const initial of [0, 1, 2, 3, 10, 60]) {
        for (const rest of [1, 2, 3, 9, 25]) {
          for (const agitate of [0, 1, 2, 5, 30]) {
            if (initial > 0 || agitate > 0) expectNoOverlap(agitated(seconds, initial, rest, agitate));
          }
        }
      }
    }
  });
});

describe('canJump', () => {
  const cues = cuesOf(0, 60, 60);

  it('allows a small correction in silence, including between two ticks', () => {
    expect(canJump(cues, 20, 20.4)).toBe(true);
    expect(canJump(cues, 52.3, 52.7)).toBe(true);
  });

  it('refuses to cut, skip or repeat a cue', () => {
    expect(canJump(cues, 0.3, 0.7)).toBe(false);
    expect(canJump(cues, 51.8, 52.2)).toBe(false);
    expect(canJump(cues, 52.2, 51.9)).toBe(false);
  });

  it('jumps over stale cues when far behind but does not land inside one', () => {
    expect(canJump(cues, 45, 52.5)).toBe(true);
    expect(canJump(cues, 53, 60.2)).toBe(false);
  });
});
