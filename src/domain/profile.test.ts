import { expect, it } from 'vitest';

import { chemistryLine, formatTime, NO_CHEMISTRY, secondsFromDigits, numberFrom, TEMPERATURE_RANGE } from './profile';

it.each([
  ['730', 450],
  ['7:30', 450],
  ['10', 10],
  ['90', 90],
  ['12000', 7200],
  ['', 0],
])('reads %j as %i seconds', (text, seconds) => {
  expect(secondsFromDigits(text)).toBe(seconds);
});

it.each([
  [10, '0:10'],
  [450, '7:30'],
  [7200, '120:00'],
])('shows %i seconds as %s', (seconds, text) => {
  expect(formatTime(seconds)).toBe(text);
});

it.each([
  [undefined, ''],
  [NO_CHEMISTRY, ''],
  [{ product: 'ID-11', dilution: { chemical: 1, water: 1 }, temperature: 20 }, 'ID-11, 1+1, 20°C'],
  [{ product: 'ID-11', dilution: { chemical: 1, water: 0 }, temperature: null }, 'ID-11, stock'],
  [{ product: ' Rodinal ', dilution: { chemical: 1, water: null }, temperature: 20 }, 'Rodinal, 20°C'],
])('puts chemistry %j on one line', (chemistry, line) => {
  expect(chemistryLine({ chemistry })).toBe(line);
});

it.each([
  ['20', 20],
  ['20,5', 20.5],
  ['37.', 37],
  ['0', 0],
  ['61', undefined],
  ['20.55', undefined],
  ['-1', undefined],
  ['', undefined],
])('reads %j as %j degrees', (text, degrees) => {
  expect(numberFrom(text, TEMPERATURE_RANGE)).toBe(degrees);
});
