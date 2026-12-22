import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GREYS } from './liquidShader';

const css = readFileSync('src/styles.css', 'utf8');
const cssColour = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];

function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const contrast = (one: string, other: string) => {
  const [dark, light] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
};

it.each(['ground', 'raised', 'control', 'liquid', 'delete'])(
  'keeps text readable on --%s (WCAG AA)',
  (background) => expect(contrast(cssColour(background), cssColour('text'))).toBeGreaterThanOrEqual(4.5),
);

it('keeps soft text and the main action readable', () => {
  expect(contrast(cssColour('text-soft'), cssColour('ground'))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(cssColour('text-soft'), cssColour('raised'))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(cssColour('on-safelight'), cssColour('safelight'))).toBeGreaterThanOrEqual(4.5);
});

it('keeps text readable on the brightest part of the liquid, and shades it around --liquid', () => {
  const hex = (grey: number) => `#${grey.toString(16).padStart(2, '0').repeat(3)}`;
  expect(contrast(hex(GREYS.bright), cssColour('text'))).toBeGreaterThanOrEqual(4.5);
  expect(hex(GREYS.base)).toBe(cssColour('liquid'));
});
