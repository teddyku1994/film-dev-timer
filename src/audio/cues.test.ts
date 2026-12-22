import { describe, expect, it } from 'vitest';
import { canJump, cueEnd, cuesFor, type Cue } from './cues';

const seconds = (...durations: number[]) => durations.map((value) => ({ seconds: value }));
const shape = (cues: Cue[]) => cues.map(({ kind, at }) => `${kind}@${at}`);

describe('cuesFor', () => {
  it('counts down the last ten seconds and marks the last three', () => {
    expect(shape(cuesFor({ steps: seconds(60), end: 'waiting' }))).toEqual([
      'step-start@0',
      'tick@50', 'tick@51', 'tick@52', 'tick@53', 'tick@54', 'tick@55', 'tick@56',
      'last-tick@57', 'last-tick@58', 'last-tick@59',
      'waiting@60',
    ]);
  });

  it('drops early ticks on short steps and chimes at every step', () => {
    expect(shape(cuesFor({ steps: seconds(5, 1, 2), end: 'finished' }))).toEqual([
      'step-start@0', 'last-tick@2', 'last-tick@3', 'last-tick@4',
      'step-start@5',
      'step-start@6',
      'finished@8',
    ]);
  });

  it('never overlaps two cues', () => {
    const cues = cuesFor({ steps: seconds(1, 2, 3, 9, 10, 11, 12, 1), end: 'finished' });
    cues.slice(1).forEach((cue, index) => expect(cue.at).toBeGreaterThan(cueEnd(cues[index])));
  });
});

describe('canJump', () => {
  const cues = cuesFor({ steps: seconds(60, 60), end: 'finished' });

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
