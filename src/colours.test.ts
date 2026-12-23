import { readFileSync } from 'node:fs';

import { expect, it } from 'vitest';

import { GRAIN_BRIGHT } from '@/lib/grain-shader';
import { GREYS } from '@/lib/liquid-shader';

const css = readFileSync('src/styles.css', 'utf8');
const cssColour = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];

function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const contrast = (one: string, other: string) => {
  const [dark, light] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
};

const hex = (grey: number) => `#${grey.toString(16).padStart(2, '0').repeat(3)}`;

it.each([
  ['background', 'foreground'],
  ['foreground', 'background'],
  ['card', 'card-foreground'],
  ['popover', 'popover-foreground'],
  ['primary', 'primary-foreground'],
  ['secondary', 'secondary-foreground'],
  ['destructive', 'destructive-foreground'],
  ['liquid', 'foreground'],
  ['background', 'muted-foreground'],
  ['card', 'muted-foreground'],
])('keeps text on --%s readable in --%s (WCAG AA)', (background, text) =>
  expect(contrast(cssColour(background), cssColour(text))).toBeGreaterThanOrEqual(4.5),
);

it('keeps text readable on the brightest part of the liquid, and shades it around --liquid', () => {
  expect(contrast(hex(GREYS.bright), cssColour('foreground'))).toBeGreaterThanOrEqual(4.5);
  expect(hex(GREYS.base)).toBe(cssColour('liquid'));
});

it('keeps text readable on the brightest grain, which stays darker than the liquid', () => {
  expect(contrast(hex(GRAIN_BRIGHT), cssColour('foreground'))).toBeGreaterThanOrEqual(4.5);
  expect(GRAIN_BRIGHT).toBeLessThan(GREYS.base);
});
