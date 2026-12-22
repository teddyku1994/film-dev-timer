import type { Interval } from './agitation';
import type { Profile } from './profile';
import { endOf, entryTitle, timelineOf, totalSeconds, type Entry } from './timeline';

/** `profile` is a snapshot, so editing the film cannot change a run in progress. */
export type Run = { profile: Profile } & (
  | { kind: 'running'; startedAt: number }
  | { kind: 'paused'; elapsed: number }
  | { kind: 'done' }
);

/** `elapsed` and `remaining` are milliseconds within the entry, or within the interval of a step. */
export type Position =
  | {
      phase: 'running' | 'paused';
      entry: Entry;
      elapsed: number;
      remaining: number;
      interval?: { kind: Interval['kind']; remaining: number };
    }
  | { phase: 'done' };

export type RunAction =
  | { type: 'start'; profile: Profile }
  | { type: 'pause' | 'resume' | 'skip' | 'restart-step' | 'start-over' | 'stop' };

/** Rounded up, so a time shows zero only once it is over. */
export const secondsLeft = ({ remaining }: { remaining: number }) => Math.ceil(remaining / 1000);

export function positionAt(run: Run, now: number): Position {
  if (run.kind === 'done') return { phase: 'done' };
  const elapsed = run.kind === 'paused' ? run.elapsed : Math.max(0, now - run.startedAt);
  const entry = timelineOf(run.profile).find((candidate) => elapsed < endOf(candidate) * 1000);
  if (!entry) return { phase: 'done' };
  const inEntry = elapsed - entry.begin * 1000;
  const interval =
    entry.kind === 'step' ? entry.intervals.find((candidate) => inEntry < candidate.end * 1000) : undefined;
  return {
    phase: run.kind,
    entry,
    elapsed: inEntry,
    remaining: entry.seconds * 1000 - inEntry,
    interval: interval && { kind: interval.kind, remaining: interval.end * 1000 - inEntry },
  };
}

/** For example "Developer, agitate". */
export function positionTitle(profile: Profile, { entry, interval }: Exclude<Position, { phase: 'done' }>) {
  const title = entryTitle(profile, entry);
  return interval ? `${title}, ${interval.kind}` : title;
}

/** Records the end of a run that finished while nobody was looking. */
export const settle = (run: Run, now: number): Run =>
  run.kind === 'running' && positionAt(run, now).phase === 'done' ? { profile: run.profile, kind: 'done' } : run;

/**
 * Skip and both restarts jump to a point and run from there at once, also from a pause.
 * Returns the same object when the action does not apply.
 */
export function reduce(current: Run | null, action: RunAction, now: number): Run | null {
  if (action.type === 'start') return { profile: action.profile, kind: 'running', startedAt: now };
  if (!current || action.type === 'stop') return null;

  const run = settle(current, now);
  const { profile } = run;
  const runFrom = (elapsed: number): Run => ({ profile, kind: 'running', startedAt: now - elapsed });
  if (action.type === 'start-over') return runFrom(0);

  const position = positionAt(run, now);
  if (run.kind === 'done' || position.phase === 'done') return run;
  const { entry } = position;
  switch (action.type) {
    case 'pause':
      return run.kind === 'running'
        ? { profile, kind: 'paused', elapsed: Math.max(0, now - run.startedAt) }
        : run;
    case 'resume':
      return run.kind === 'paused' ? runFrom(run.elapsed) : run;
    case 'skip':
      return endOf(entry) < totalSeconds(profile) ? runFrom(endOf(entry) * 1000) : { profile, kind: 'done' };
    case 'restart-step': {
      const step = entry.kind === 'step' ? entry.step : entry.next - 1;
      const start = timelineOf(profile).find((candidate) => candidate.kind === 'step' && candidate.step === step);
      return runFrom((start ?? entry).begin * 1000);
    }
    default: {
      const unhandled: never = action.type;
      return unhandled;
    }
  }
}
