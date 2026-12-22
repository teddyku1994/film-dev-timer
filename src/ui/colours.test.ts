import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LIQUIDS } from './colours';

const css = readFileSync('src/styles.css', 'utf8');
const cssColour = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];

function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

it.each([cssColour('tank'), ...LIQUIDS])('keeps text readable on %s (WCAG AA)', (background) => {
  expect((luminance(background) + 0.05) / (luminance(cssColour('ink')) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
