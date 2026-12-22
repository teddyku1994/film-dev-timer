import { stepLabel, type Profile } from './profile';

/** One stretch of a run. `begin` and `seconds` are whole seconds from the start of the run. */
export type Entry = { begin: number; seconds: number } & (
  | { kind: 'step'; step: number }
  | { kind: 'gap'; next: number }
);

interface Timed {
  gapSeconds: number;
  steps: { seconds: number }[];
}

/** Every step in order, with time to pour between each two. */
export function timelineOf({ gapSeconds, steps }: Timed): Entry[] {
  const entries: Entry[] = [];
  let begin = 0;
  steps.forEach(({ seconds }, index) => {
    if (index > 0 && gapSeconds > 0) {
      entries.push({ kind: 'gap', next: index, begin, seconds: gapSeconds });
      begin += gapSeconds;
    }
    entries.push({ kind: 'step', step: index, begin, seconds });
    begin += seconds;
  });
  return entries;
}

export const endOf = (entry: Entry) => entry.begin + entry.seconds;

export function totalSeconds(profile: Timed): number {
  const last = timelineOf(profile).at(-1);
  return last ? endOf(last) : 0;
}

export const entryTitle = (profile: Profile, entry: Entry) =>
  entry.kind === 'step'
    ? stepLabel(profile, entry.step)
    : `Pour out ${stepLabel(profile, entry.next - 1)}, pour in ${stepLabel(profile, entry.next)}`;
