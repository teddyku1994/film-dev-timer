import type { Segment } from '../domain/run';

type CueKind = 'step-start' | 'tick' | 'last-tick' | 'waiting' | 'finished';

export interface Cue {
  kind: CueKind;
  /** Seconds from the start of the segment. */
  at: number;
}

interface Note {
  at: number;
  seconds: number;
  hz: number;
  level: number;
}

const COUNTDOWN_SECONDS = 10;
/** Quiet after a start chime. It keeps the chime clear and gives the player time to get on the clock. */
const CLEAR_SECONDS = 2;
const LAST_TICKS = 3;

/**
 * Told apart by shape as well as pitch: three notes rising, one beep, a quick double beep,
 * a falling pair played twice, and three short notes into a long chord.
 */
export const CUE_NOTES: Record<CueKind, Note[]> = {
  'step-start': [
    { at: 0, seconds: 0.16, hz: 587, level: 0.6 },
    { at: 0.14, seconds: 0.16, hz: 784, level: 0.6 },
    { at: 0.28, seconds: 0.36, hz: 1175, level: 0.6 },
  ],
  tick: [{ at: 0, seconds: 0.09, hz: 740, level: 0.5 }],
  'last-tick': [
    { at: 0, seconds: 0.07, hz: 1568, level: 0.65 },
    { at: 0.11, seconds: 0.09, hz: 1568, level: 0.65 },
  ],
  waiting: [
    { at: 0, seconds: 0.3, hz: 988, level: 0.6 },
    { at: 0.24, seconds: 0.42, hz: 622, level: 0.6 },
    { at: 0.8, seconds: 0.3, hz: 988, level: 0.6 },
    { at: 1.04, seconds: 0.5, hz: 622, level: 0.6 },
  ],
  finished: [
    { at: 0, seconds: 0.14, hz: 784, level: 0.6 },
    { at: 0.18, seconds: 0.14, hz: 784, level: 0.6 },
    { at: 0.36, seconds: 0.14, hz: 784, level: 0.6 },
    { at: 0.56, seconds: 1.9, hz: 523, level: 0.25 },
    { at: 0.56, seconds: 1.9, hz: 784, level: 0.25 },
    { at: 0.56, seconds: 1.9, hz: 1047, level: 0.3 },
  ],
};

export const cueEnd = (cue: Cue) =>
  cue.at + Math.max(...CUE_NOTES[cue.kind].map((note) => note.at + note.seconds));

export function cuesFor(segment: { steps: Pick<Segment['steps'][number], 'seconds'>[]; end: Segment['end'] }): Cue[] {
  const cues: Cue[] = [];
  let begin = 0;
  for (const { seconds } of segment.steps) {
    cues.push({ kind: 'step-start', at: begin });
    for (let left = Math.min(COUNTDOWN_SECONDS, seconds - CLEAR_SECONDS); left >= 1; left--) {
      cues.push({ kind: left <= LAST_TICKS ? 'last-tick' : 'tick', at: begin + seconds - left });
    }
    begin += seconds;
  }
  cues.push({ kind: segment.end, at: begin });
  return cues;
}

/**
 * Whether the playhead can move without the listener noticing. A small correction must not cut,
 * skip or repeat a cue. Past a second of error the cues are wrong anyway, so it only has to avoid
 * landing in the middle of one.
 */
export function canJump(cues: Cue[], from: number, to: number): boolean {
  if (Math.abs(to - from) > 1) return !cues.some((cue) => cue.at < to && to < cueEnd(cue));
  const low = Math.min(from, to);
  const high = Math.max(from, to);
  return !cues.some((cue) => cue.at < high && low < cueEnd(cue));
}
