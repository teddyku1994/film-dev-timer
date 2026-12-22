import { readFileSync } from 'node:fs';

import { expect, it } from 'vitest';

import { cn } from '@/lib/utils';

const css = readFileSync('src/styles.css', 'utf8');
const sizes = [...css.matchAll(/--text-([a-z-]+): \d/g)].map(([, name]) => `text-${name}`);
const weights = [...css.matchAll(/--font-weight-([a-z-]+): \d/g)].map(([, name]) => `font-${name}`);
const radii = [...css.matchAll(/--radius-([a-z-]+): \d/g)].map(([, name]) => `rounded-${name}`);

it('finds the theme it checks', () => {
  expect(sizes).toContain('text-note');
  expect(weights).toContain('font-label');
  expect(radii).toContain('rounded-sheet');
});

it.each(sizes)('cn keeps %s beside a text colour', (size) => {
  expect(cn(size, 'text-muted-foreground')).toBe(`${size} text-muted-foreground`);
});

it('cn keeps a line height when a size follows it', () => {
  expect(cn('text-title leading-[1.08]', 'text-display')).toBe('leading-[1.08] text-display');
});

it.each([
  ['size', sizes],
  ['weight', weights],
  ['radius', radii],
])('cn lets the last %s win', (_, names) => {
  expect(cn(names)).toBe(names.at(-1));
});

it('turns every transition off for people who prefer less motion', () => {
  const [, still] = css.split('@media (prefers-reduced-motion: reduce)');
  expect(still).toMatch(/\*,\s*::before,\s*::after,\s*::backdrop\s*\{\s*transition: none !important;/);
});
