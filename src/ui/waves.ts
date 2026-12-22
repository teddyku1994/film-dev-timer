/** The furthest the surface gets from its level, in pixels, up or down. */
export const WAVE_REACH = 36;

const TURN = 2 * Math.PI;
/** One slosh from side to side and back. */
const SLOSH_SECONDS = 1.5;
/** A wide tank would otherwise slosh no steeper than a ripple, and a narrow one far too steeply. */
const sloshHeight = (width: number) => Math.min(20, Math.max(12, width * 0.036));

/**
 * How far the surface is above its level, in pixels, `x` pixels from the left of a tank.
 *
 * Shaken water swings between the walls in several ways at once: the whole surface tips, and
 * shorter swings ride on it, each faster by the square root of how many fit in the tank. Those
 * never line up again, so the movement does not visibly repeat. Low ripples run across them.
 */
export function waveHeight(x: number, seconds: number, width: number): number {
  const swing = (count: number, shift: number) =>
    Math.cos((Math.PI * count * x) / width) * Math.sin((TURN * seconds * Math.sqrt(count)) / SLOSH_SECONDS + shift);
  const ripple = (length: number, speed: number) => Math.sin(TURN * ((x - speed * seconds) / length));
  return (
    sloshHeight(width) * (swing(1, 0) + 0.35 * swing(2, 1.3) + 0.22 * swing(3, 2.1)) +
    3 * ripple(380, 210) +
    1.2 * ripple(210, -140)
  );
}

/** Moves the strength of the waves, from 0 to 1, towards shaking or towards rest. Water settles slower than it stirs. */
export function nextStrength(strength: number, isShaking: boolean, seconds: number): number {
  const target = isShaking ? 1 : 0;
  return target + (strength - target) * Math.exp(-seconds / (isShaking ? 0.35 : 0.9));
}
