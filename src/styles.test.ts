import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readFileSync('src/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const components = readdirSync('src/ui')
  .filter((file) => file.endsWith('.tsx'))
  .map((file) => readFileSync(`src/ui/${file}`, 'utf8'))
  .join('\n');

it('has a rule for every class a component names', () => {
  const classes = [...components.matchAll(/className="([^"]+)"/g)].flatMap(([, names]) => names.split(' '));
  expect(classes.filter((name) => !new RegExp(`\\.${name}(?![\\w-])`).test(css))).toEqual([]);
});

it('turns every transition off for people who prefer less motion', () => {
  const [animated, still] = css.split('@media (prefers-reduced-motion: reduce)');
  const moving = [...animated.matchAll(/([^{}]+)\{[^{}]*\btransition:(?! none)/g)]
    .flatMap(([, selectors]) => selectors.split(','))
    // Both sit on an element that also has .liquid.
    .map((selector) => selector.trim().replace(/^\.liquid-(slide|fill)$/, '.liquid'));
  const stopped = still.split('{')[1].split(',').map((selector) => selector.trim());
  expect(moving.filter((selector) => !stopped.includes(selector))).toEqual([]);
});
