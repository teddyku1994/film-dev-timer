import { expect, it } from 'vitest';

import { PRESETS } from '@/domain/presets';
import { NO_CHEMISTRY } from '@/domain/profile';

import { isFoaming } from './foam';

const withProduct = (name: string, product: string) => ({ name, chemistry: { ...NO_CHEMISTRY, product } });

it.each([
  'Wetting agent',
  'WETTING-AGENT',
  'wettingagent',
  'Rinse in wetting  agent',
  'Photo-Flo',
  'Photo Flo 200',
  'photoflo',
  'Photo\u2011Flo',
  'Ilfotol',
  'Adoflo II',
  'Mirasol 2000',
  'Stabilizer',
  'C-41 stabiliser',
])('foams in a step or with a product called %j', (text) => {
  expect(isFoaming({ name: text })).toBe(true);
  expect(isFoaming(withProduct('Final rinse', text))).toBe(true);
  expect(isFoaming(withProduct('', text))).toBe(true);
  expect(isFoaming(withProduct(text, ''))).toBe(true);
});

it.each(['', ' ', '-', 'Wash', 'Fixer', 'Stop bath', 'Developer', 'Pre-soak', 'Hypo clear', 'Photo fixer'])(
  'does not foam in a step or with a product called %j',
  (text) => {
    expect(isFoaming({ name: text })).toBe(false);
    expect(isFoaming(withProduct(text, text))).toBe(false);
  },
);

it('does not join the name and the product into one word', () =>
  expect(isFoaming(withProduct('Photo', 'Flo'))).toBe(false));

it('foams in two of the preset steps', () =>
  expect(PRESETS.filter(isFoaming).map(({ name }) => name)).toEqual(['Wetting agent', 'Stabilizer']));
