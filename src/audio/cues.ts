import { endOf, type Entry } from '../domain/timeline';

type CueKind = 'step-start' | 'tick' | 'last-tick' | 'pour' | 'pour-tick' | 'finished';

export interface Cue {
  kind: CueKind;
  /** Seconds from the start of the run. */
  at: number;
}

interface Note {
  at: number;
  seconds: number;
  hz: number;
  level: number;
}

const COUNTDOWN_SECONDS = 10;
const LAST_TICKS = 3;
const POUR_TICKS = 3;
/** Quiet after an opening sound. It keeps the sound clear and gives the player time to get on the clock. */
const CLEAR_SECONDS = 2;

/**
 * Told apart by shape as well as pitch: three notes rising, one beep, a quick double beep, a falling
 * pair played twice, one low soft note, and three short notes into a long chord. The opening sounds
 * are under a second, so not even a one second step or gap makes two overlap.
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
  pour: [
    { at: 0, seconds: 0.18, hz: 988, level: 0.6 },
    { at: 0.17, seconds: 0.22, hz: 622, level: 0.6 },
    { at: 0.44, seconds: 0.18, hz: 988, level: 0.6 },
    { at: 0.61, seconds: 0.28, hz: 622, level: 0.6 },
  ],
  'pour-tick': [{ at: 0, seconds: 0.16, hz: 392, level: 0.32 }],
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

/** Every sound of a run in order. The last one marks its end. */
export function cuesFor(timeline: Entry[]): Cue[] {
  const cues: Cue[] = [];
  let end = 0;
  for (const entry of timeline) {
    end = endOf(entry);
    const isStep = entry.kind === 'step';
    cues.push({ kind: isStep ? 'step-start' : 'pour', at: entry.begin });
    const ticks = Math.min(isStep ? COUNTDOWN_SECONDS : POUR_TICKS, entry.seconds - CLEAR_SECONDS);
    for (let left = ticks; left >= 1; left--) {
      const stepTick = left <= LAST_TICKS ? 'last-tick' : 'tick';
      cues.push({ kind: isStep ? stepTick : 'pour-tick', at: end - left });
    }
  }
  cues.push({ kind: 'finished', at: end });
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
