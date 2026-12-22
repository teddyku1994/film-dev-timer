import { expect, it } from 'vitest';
import { chemistryLine, formatTime, NO_CHEMISTRY, secondsFromDigits } from './profile';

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
  [{ product: 'ID-11', dilution: '1+1', temperature: '20°C' }, 'ID-11, 1+1, 20°C'],
  [{ product: ' Rodinal ', dilution: '  ', temperature: '20°C' }, 'Rodinal, 20°C'],
])('puts chemistry %j on one line', (chemistry, line) => {
  expect(chemistryLine({ chemistry })).toBe(line);
});
