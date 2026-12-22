import { formatTime, STEP_RANGE, type SecondsRange, type Step } from './profile';

/** Agitate once, then rest and agitate in turn until the step ends. All in whole seconds. */
export interface Agitation {
  initialSeconds: number;
  restSeconds: number;
  /** 0 means the film stands after the first agitation. */
  agitateSeconds: number;
}

export const USUAL_AGITATION: Agitation = { initialSeconds: 60, restSeconds: 25, agitateSeconds: 5 };

/** One of the two agitation times must be above zero, or there is no agitation at all. */
export function agitationRanges({ initialSeconds, agitateSeconds }: Agitation): Record<keyof Agitation, SecondsRange> {
  const { max } = STEP_RANGE;
  return {
    initialSeconds: { min: agitateSeconds > 0 ? 0 : 1, max },
    restSeconds: { min: 1, max },
    agitateSeconds: { min: initialSeconds > 0 ? 0 : 1, max },
  };
}

/** `start` and `end` are seconds from the start of the step. */
export interface Interval {
  kind: 'agitate' | 'rest';
  start: number;
  end: number;
}

type Agitated = Pick<Step, 'seconds' | 'agitation'>;

/** What to do from the first to the last second of a step, or nothing for a step without agitation. */
export function intervalsOf({ seconds, agitation }: Agitated): Interval[] {
  if (!agitation) return [];
  const intervals: Interval[] = [];
  let start = 0;
  const add = (kind: Interval['kind'], length: number) => {
    const end = Math.min(start + length, seconds);
    if (end > start) intervals.push({ kind, start, end });
    start = end;
  };
  add('agitate', agitation.initialSeconds);
  // oxlint-disable-next-line eslint/no-unmodified-loop-condition -- add() moves start
  while (start < seconds) {
    add('rest', agitation.agitateSeconds > 0 ? agitation.restSeconds : seconds);
    add('agitate', agitation.agitateSeconds);
  }
  return intervals;
}

/** The whole pattern in words, for example "Agitate 1:00, then rest 0:25 and agitate 0:05, 20 times". */
export function describeAgitation(step: Agitated, { initialSeconds, restSeconds, agitateSeconds }: Agitation): string {
  if (initialSeconds >= step.seconds) return 'Agitate for the whole step';
  const intervals = intervalsOf(step);
  const again = intervals.some(({ kind, start }) => kind === 'agitate' && start > 0);
  const first = initialSeconds > 0 ? `Agitate ${formatTime(initialSeconds)}, then rest` : 'Rest';
  if (!again) return `${first} to the end`;

  const rounds = intervals.filter(({ kind }) => kind === 'rest').length;
  const last = intervals[intervals.length - 1];
  const isCutShort = last.kind === 'rest' || last.end - last.start < agitateSeconds;
  return (
    `${first} ${formatTime(restSeconds)} and agitate ${formatTime(agitateSeconds)}, ` +
    (rounds === 1 ? 'once' : `${rounds} times`) +
    (isCutShort ? '. The end of the step cuts the last round short' : '')
  );
}

/** Short enough for a closed row, for example "Agitate 1:00, then 0:05 every 0:30". */
export function agitationBrief(step: Agitated, { initialSeconds, restSeconds, agitateSeconds }: Agitation): string {
  if (initialSeconds >= step.seconds) return 'Agitate for the whole step';
  const first = `Agitate ${formatTime(initialSeconds)}, then`;
  if (agitateSeconds === 0) return `${first} rest`;
  const rounds = `${formatTime(agitateSeconds)} every ${formatTime(restSeconds + agitateSeconds)}`;
  return initialSeconds > 0 ? `${first} ${rounds}` : `Agitate ${rounds}`;
}
