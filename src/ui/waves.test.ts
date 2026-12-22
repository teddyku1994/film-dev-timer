import { expect, it } from 'vitest';
import { nextStrength, WAVE_REACH, waveHeight } from './waves';

it('keeps the surface inside its strip on every screen, so no gap opens above the liquid', () => {
  for (const width of [320, 390, 768, 1440, 2560]) {
    for (let seconds = 0; seconds < 60; seconds += 0.05) {
      for (let part = 0; part <= 20; part++) {
        expect(Math.abs(waveHeight((part / 20) * width, seconds, width))).toBeLessThan(WAVE_REACH);
      }
    }
  }
});

it('stirs up quickly and settles slowly', () => {
  expect(nextStrength(0, true, 1)).toBeGreaterThan(0.9);
  expect(nextStrength(1, false, 1)).toBeGreaterThan(0.25);
  expect(nextStrength(1, false, 5)).toBeLessThan(0.01);
});
