/** The part of the time to pour in which the old chemical runs out. The next one fills the tank in the rest. */
export const POUR_OUT_PART = 0.4;

export type Pour = 'out' | 'in';

/** `shown` is how much of the time to pour has passed, from 0 to 1. */
export const pourAt = (shown: number): { pour: Pour; level: number } => ({
  pour: shown < POUR_OUT_PART ? 'out' : 'in',
  level: Math.max(0, (shown - POUR_OUT_PART) / (1 - POUR_OUT_PART)),
});

/** Moves the strength of the waves towards `target`, both from 0 to 1. Water settles slower than it stirs. */
export const nextStrength = (strength: number, target: number, seconds: number) =>
  target + (strength - target) * Math.exp(-seconds / (target > strength ? 0.35 : 0.9));
