import { expect, it } from 'vitest';

import { nextStrength, POUR_OUT_PART, pourAt } from '@/lib/pour';

it('empties the tank first and has it full when the time to pour is over', () => {
  expect(pourAt(0, 'both')).toEqual({ pour: 'out', level: 0 });
  expect(pourAt(POUR_OUT_PART - 0.01, 'both')).toEqual({ pour: 'out', level: 0 });
  expect(pourAt(POUR_OUT_PART, 'both')).toEqual({ pour: 'in', level: 0 });
  expect(pourAt(1, 'both')).toEqual({ pour: 'in', level: 1 });
});

it('only empties or only fills when each has its own time', () => {
  expect([0, 1].map((shown) => pourAt(shown, 'out'))).toEqual([
    { pour: 'out', level: 0 },
    { pour: 'out', level: 0 },
  ]);
  expect([0, 0.5].map((shown) => pourAt(shown, 'in'))).toEqual([
    { pour: 'in', level: 0 },
    { pour: 'in', level: 0.5 },
  ]);
});

it('stirs up quickly and settles slowly', () => {
  expect(nextStrength(0, 1, 1)).toBeGreaterThan(0.9);
  expect(nextStrength(1, 0, 1)).toBeGreaterThan(0.25);
  expect(nextStrength(1, 0, 5)).toBeLessThan(0.01);
});
