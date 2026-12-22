import { expect, it } from 'vitest';
import { nextStrength, POUR_OUT_PART, pourAt } from './pour';

it('empties the tank first and has it full when the time to pour is over', () => {
  expect(pourAt(0)).toEqual({ pour: 'out', level: 0 });
  expect(pourAt(POUR_OUT_PART - 0.01)).toEqual({ pour: 'out', level: 0 });
  expect(pourAt(POUR_OUT_PART)).toEqual({ pour: 'in', level: 0 });
  expect(pourAt(1)).toEqual({ pour: 'in', level: 1 });
});

it('stirs up quickly and settles slowly', () => {
  expect(nextStrength(0, 1, 1)).toBeGreaterThan(0.9);
  expect(nextStrength(1, 0, 1)).toBeGreaterThan(0.25);
  expect(nextStrength(1, 0, 5)).toBeLessThan(0.01);
});
