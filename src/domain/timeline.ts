import { intervalsOf, type Interval } from './agitation';
import { stepLabel, type Profile, type Step } from './profile';

/** One stretch of a run. `begin` and `seconds` are whole seconds from the start of the run. */
export type Entry = { begin: number; seconds: number } & (
  | { kind: 'step'; step: number; intervals: Interval[] }
  | { kind: 'gap'; next: number; pour: 'out' | 'in' | 'both' }
);

interface Timed {
  gapSeconds: number;
  pourOutSeconds?: number;
  steps: Pick<Step, 'seconds' | 'agitation'>[];
}

/**
 * How much of the end of a step goes to pouring it out. At most half of a short step, and nothing of
 * the last one, which has no next step to be ready for.
 */
export const pourOutOf = ({ pourOutSeconds = 0, steps }: Omit<Timed, 'gapSeconds'>, index: number) =>
  index < steps.length - 1 ? Math.min(pourOutSeconds, Math.floor(steps[index].seconds / 2)) : 0;

/**
 * Every step in order, with the pouring between each two. Pouring out early is taken from the end of
 * the step, so it does not make the step longer, and the time between steps is then for pouring in.
 */
export function timelineOf(film: Timed): Entry[] {
  const { gapSeconds, steps } = film;
  const entries: Entry[] = [];
  let begin = 0;
  steps.forEach((step, index) => {
    const early = pourOutOf(film, index);
    const seconds = step.seconds - early;
    if (index > 0 && gapSeconds > 0) {
      const pour = pourOutOf(film, index - 1) > 0 ? 'in' : 'both';
      entries.push({ kind: 'gap', next: index, pour, begin, seconds: gapSeconds });
      begin += gapSeconds;
    }
    entries.push({ kind: 'step', step: index, begin, seconds, intervals: intervalsOf({ ...step, seconds }) });
    begin += seconds;
    if (early > 0) {
      entries.push({ kind: 'gap', next: index + 1, pour: 'out', begin, seconds: early });
      begin += early;
    }
  });
  return entries;
}

export const endOf = (entry: Entry) => entry.begin + entry.seconds;

export function totalSeconds(profile: Timed): number {
  const last = timelineOf(profile).at(-1);
  return last ? endOf(last) : 0;
}

/** What to pour in a gap, for example ["Pour out Developer", "Pour in Stop bath"]. */
export const pourLines = (profile: Profile, { next, pour }: Extract<Entry, { kind: 'gap' }>) => [
  ...(pour === 'in' ? [] : [`Pour out ${stepLabel(profile, next - 1)}`]),
  ...(pour === 'out' ? [] : [`Pour in ${stepLabel(profile, next)}`]),
];

export const entryTitle = (profile: Profile, entry: Entry) =>
  entry.kind === 'step'
    ? stepLabel(profile, entry.step)
    : pourLines(profile, entry).join(', ').replace(', Pour', ', pour');
