import { filmLabel, type Profile, type Step } from './profile';

/** The step's time when the film is pushed (stops above 0) or pulled (below 0), instead of its normal time. */
export interface PushPullTime {
  stops: number;
  seconds: number;
}

export const MAX_STOPS = 9;

/** For example "Push 1", "Pull 2" or "Normal". */
export const stopsLabel = (stops: number) =>
  stops === 0 ? 'Normal' : `${stops > 0 ? 'Push' : 'Pull'} ${Math.abs(stops)}`;

/** Every choice the film has times for, from the strongest pull to the strongest push. */
export const stopsOf = ({ steps }: Pick<Profile, 'steps'>): number[] =>
  [...new Set([0, ...steps.flatMap(({ pushPull = [] }) => pushPull.map(({ stops }) => stops))])].toSorted(
    (a, b) => a - b,
  );

const secondsAt = ({ pushPull }: Step, stops: number) => pushPull?.find((time) => time.stops === stops)?.seconds;

const withTime = (step: Step, time: PushPullTime): Step => ({
  ...step,
  pushPull: [...(step.pushPull ?? []).filter(({ stops }) => stops !== time.stops), time].toSorted(
    (a, b) => a.stops - b.stops,
  ),
});

/** The steps a new push or pull changes: those that have such times already, or else the first developer. */
export function developingSteps(steps: Step[]): Step[] {
  const timed = steps.filter(({ pushPull = [] }) => pushPull.length > 0);
  return timed.length > 0 ? timed : steps.filter(({ name }) => /\bdev/i.test(name)).slice(0, 1);
}

/** Each developing step gets a time for the choice, as a copy of its normal time. A time it already has stays. */
export function addStops(steps: Step[], stops: number): Step[] {
  const developing = developingSteps(steps);
  return steps.map((step) =>
    developing.includes(step) && secondsAt(step, stops) === undefined
      ? withTime(step, { stops, seconds: step.seconds })
      : step,
  );
}

export const setStopsTime = (steps: Step[], id: string, time: PushPullTime): Step[] =>
  steps.map((step) => (step.id === id ? withTime(step, time) : step));

export const removeStops = (steps: Step[], stops: number): Step[] =>
  steps.map((step) => {
    const rest = step.pushPull?.filter((time) => time.stops !== stops);
    return { ...step, pushPull: rest?.length ? rest : undefined };
  });

/** The film with the times of one choice in place. A step without a time for it keeps its normal time. */
export function developedAt(profile: Profile, stops: number): Profile {
  if (stops === 0) return profile;
  return {
    ...profile,
    name: `${filmLabel(profile)}, ${stopsLabel(stops).toLowerCase()}`,
    steps: profile.steps.map((step) => ({
      ...step,
      seconds: secondsAt(step, stops) ?? step.seconds,
    })),
  };
}
