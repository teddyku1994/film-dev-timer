import { totalSeconds, type Profile, type Step } from './profile';

/** Steps that follow each other without a tap. */
export interface Segment {
  first: number;
  steps: Step[];
  end: 'waiting' | 'finished';
}

/** `profile` is a snapshot, so editing the film cannot change a run in progress. */
export type Run = { profile: Profile } & (
  | { kind: 'running'; segment: number; startedAt: number }
  | { kind: 'paused'; segment: number; elapsed: number }
  | { kind: 'waiting'; segment: number }
  | { kind: 'done' }
);

export type Position =
  | { phase: 'running' | 'paused'; step: number; elapsed: number; remaining: number }
  | { phase: 'waiting'; step: number }
  | { phase: 'done' };

export type RunAction =
  | { type: 'open'; profile: Profile }
  | { type: 'start' | 'pause' | 'resume' | 'skip' | 'back' | 'stop' };

/** Going back this soon after a step began means the previous step, not a restart. */
const BACK_WINDOW_MS = 5000;

export function segmentsOf(steps: Step[]): Segment[] {
  const segments: Segment[] = [];
  steps.forEach((step, index) => {
    const current = segments.at(-1);
    if (current && step.start === 'auto') {
      current.steps.push(step);
      return;
    }
    if (current) current.end = 'waiting';
    segments.push({ first: index, steps: [step], end: 'finished' });
  });
  return segments;
}

/** All times are in milliseconds and come from the wall clock. */
export function positionAt(run: Run, now: number): Position {
  if (run.kind === 'done') return { phase: 'done' };
  const segment = segmentsOf(run.profile.steps)[run.segment];
  if (run.kind === 'waiting') return { phase: 'waiting', step: segment.first };

  const elapsed = run.kind === 'paused' ? run.elapsed : Math.max(0, now - run.startedAt);
  let begin = 0;
  for (const [index, step] of segment.steps.entries()) {
    const end = begin + step.seconds * 1000;
    if (elapsed < end) {
      return {
        phase: run.kind,
        step: segment.first + index,
        elapsed: elapsed - begin,
        remaining: end - elapsed,
      };
    }
    begin = end;
  }
  return segment.end === 'finished'
    ? { phase: 'done' }
    : { phase: 'waiting', step: segment.first + segment.steps.length };
}

/** An opened film whose first step has not been started. */
export const isReady = (run: Run) => run.kind === 'waiting' && run.segment === 0;

/** The step that "back" goes to, or null when there is nothing to go back to. */
export function backTarget(run: Run, now: number): number | null {
  const position = positionAt(run, now);
  if (position.phase === 'done') return null;
  if (position.phase === 'waiting') return position.step === 0 ? null : position.step - 1;
  return position.elapsed < BACK_WINDOW_MS && position.step > 0 ? position.step - 1 : position.step;
}

function afterSegment(run: Exclude<Run, { kind: 'done' }>): Run {
  const segments = segmentsOf(run.profile.steps);
  return run.segment + 1 < segments.length
    ? { profile: run.profile, kind: 'waiting', segment: run.segment + 1 }
    : { profile: run.profile, kind: 'done' };
}

/** Records the end of a segment that ran out while nobody was looking. */
export function settle(run: Run, now: number): Run {
  if (run.kind !== 'running' || positionAt(run, now).phase === 'running') return run;
  return afterSegment(run);
}

function moveTo(run: Run, step: number, now: number): Run {
  const { profile } = run;
  const segments = segmentsOf(profile.steps);
  const segment = segments.findLastIndex((candidate) => candidate.first <= step);
  const elapsed = totalSeconds(profile.steps.slice(segments[segment].first, step)) * 1000;
  return run.kind === 'paused'
    ? { profile, kind: 'paused', segment, elapsed }
    : { profile, kind: 'running', segment, startedAt: now - elapsed };
}

/** Returns the same object when the action does not apply. */
export function reduce(current: Run | null, action: RunAction, now: number): Run | null {
  if (action.type === 'open') return { profile: action.profile, kind: 'waiting', segment: 0 };
  if (!current || action.type === 'stop') return null;

  const run = settle(current, now);
  const { profile } = run;
  switch (action.type) {
    case 'start':
      return run.kind === 'waiting' ? { profile, kind: 'running', segment: run.segment, startedAt: now } : run;
    case 'pause':
      return run.kind === 'running'
        ? { profile, kind: 'paused', segment: run.segment, elapsed: Math.max(0, now - run.startedAt) }
        : run;
    case 'resume':
      return run.kind === 'paused'
        ? { profile, kind: 'running', segment: run.segment, startedAt: now - run.elapsed }
        : run;
    case 'skip': {
      const position = positionAt(run, now);
      if (run.kind === 'done' || position.phase === 'waiting' || position.phase === 'done') return run;
      const next = position.step + 1;
      return profile.steps[next]?.start === 'auto' ? moveTo(run, next, now) : afterSegment(run);
    }
    case 'back': {
      const step = backTarget(run, now);
      return step === null ? run : moveTo(run, step, now);
    }
    default: {
      const unhandled: never = action.type;
      return unhandled;
    }
  }
}
