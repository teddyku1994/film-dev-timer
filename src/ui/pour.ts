/** The part of the time to pour in which the old chemical runs out. The next one fills the tank in the rest. */
export const POUR_OUT_PART = 0.4;

export type Pour = 'out' | 'in';

/** How much of a pour goes to running out, from 0 to 1. */
export const outPartOf = (pour: Pour | 'both') => ({ out: 1, in: 0, both: POUR_OUT_PART })[pour];

/** `shown` is how much of the time to pour has passed, from 0 to 1. */
export function pourAt(shown: number, pour: Pour | 'both'): { pour: Pour; level: number } {
  const outPart = outPartOf(pour);
  if (pour === 'out' || shown < outPart) return { pour: 'out', level: 0 };
  return { pour: 'in', level: (shown - outPart) / (1 - outPart) };
}

/** Moves the strength of the waves towards `target`, both from 0 to 1. Water settles slower than it stirs. */
export const nextStrength = (strength: number, target: number, seconds: number) =>
  target + (strength - target) * Math.exp(-seconds / (target > strength ? 0.35 : 0.9));
