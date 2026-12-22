import { expect, it } from 'vitest';

import { KNOB_MS, knobPath, movingKnob, restingKnob } from './knob';

const xs = (shape: readonly number[]) => shape.filter((_, index) => index % 2 === 0);
const left = (shape: readonly number[]) => Math.min(...xs(shape));
const right = (shape: readonly number[]) => Math.max(...xs(shape));

it.each([true, false])('sets off from where it was and ends at rest, on: %s', (checked) => {
  const from = restingKnob(!checked);
  expect(movingKnob(from, checked, 0)).toEqual(from);
  expect(movingKnob(from, checked, KNOB_MS)).toBe(restingKnob(checked));
});

it.each([true, false])('reaches across the whole track before it lets go, on: %s', (checked) => {
  const stretched = movingKnob(restingKnob(!checked), checked, 150);
  expect(left(stretched)).toBeCloseTo(0);
  expect(right(stretched)).toBeCloseTo(36);
});

it.each([true, false])('never jumps between frames, on: %s', (checked) => {
  let before = restingKnob(!checked);
  const from = before;
  for (let ms = 1; ms <= KNOB_MS; ms++) {
    const now = movingKnob(from, checked, ms);
    expect(Math.max(...now.map((value, index) => Math.abs(value - before[index])))).toBeLessThan(0.6);
    before = now;
  }
});

it('turns back from halfway without twisting', () => {
  const halfway = movingKnob(restingKnob(false), true, 100);
  const [rightX, , , , , , , bottomY] = movingKnob(halfway, false, 20);
  expect(rightX).toBeGreaterThan(18);
  expect(bottomY).toBeCloseTo(18, 0);
});

it('draws a closed path of four curves', () => {
  expect(knobPath(restingKnob(false))).toMatch(/^M18 9C(-?[\d.]+ ){23}-?[\d.]+Z$/);
});
