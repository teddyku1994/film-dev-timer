import { describe, expect, it } from 'vitest';
import { timelineOf } from '../domain/timeline';
import { canJump, cueEnd, cuesFor, type Cue } from './cues';

const cuesOf = (gapSeconds: number, ...durations: number[]) =>
  cuesFor(timelineOf({ gapSeconds, steps: durations.map((seconds) => ({ seconds })) }));
const shape = (cues: Cue[]) => cues.map(({ kind, at }) => `${kind}@${at}`);

describe('cuesFor', () => {
  it('counts down each step and each pour, in different sounds', () => {
    expect(shape(cuesOf(20, 60, 12))).toEqual([
      'step-start@0',
      'tick@50', 'tick@51', 'tick@52', 'tick@53', 'tick@54', 'tick@55', 'tick@56',
      'last-tick@57', 'last-tick@58', 'last-tick@59',
      'pour@60',
      'pour-tick@77', 'pour-tick@78', 'pour-tick@79',
      'step-start@80',
      'tick@82', 'tick@83', 'tick@84', 'tick@85', 'tick@86', 'tick@87', 'tick@88',
      'last-tick@89', 'last-tick@90', 'last-tick@91',
      'finished@92',
    ]);
  });

  it('goes straight to the next chime when there is no time to pour', () => {
    expect(shape(cuesOf(0, 5, 1, 2))).toEqual([
      'step-start@0', 'last-tick@2', 'last-tick@3', 'last-tick@4',
      'step-start@5',
      'step-start@6',
      'finished@8',
    ]);
  });

  it('drops pour ticks that a short pour has no room for', () => {
    const pourSounds = (gap: number) => shape(cuesOf(gap, 1, 1)).slice(1, -2);
    expect(pourSounds(4)).toEqual(['pour@1', 'pour-tick@3', 'pour-tick@4']);
    expect(pourSounds(3)).toEqual(['pour@1', 'pour-tick@3']);
    expect(pourSounds(2)).toEqual(['pour@1']);
    expect(pourSounds(1)).toEqual(['pour@1']);
  });

  it('never overlaps two cues', () => {
    for (let gap = 0; gap <= 12; gap++) {
      const cues = cuesOf(gap, 1, 2, 3, 4, 9, 10, 11, 12, 13, 1);
      cues.slice(1).forEach((cue, index) => expect(cue.at).toBeGreaterThan(cueEnd(cues[index])));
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
