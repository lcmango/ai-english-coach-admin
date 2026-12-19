import { expect, it } from 'vitest';
import { parseFen, parseUnitAmount, yuan } from './pricing';

it('converts exact decimal prices within the backend integer range', () => {
  expect(parseFen('0.29')).toBe(29);
  expect(parseFen('899.9')).toBe(89990);
  for (const fen of [1, 89900, 2147483647])
    expect(parseFen(yuan(fen))).toBe(fen);
  for (const invalid of ['', '0', '-1', '0.001', '1e2', '21474836.48'])
    expect(parseFen(invalid)).toBeUndefined();
});

it('only accepts an empty price when purchases are disabled', () => {
  expect(parseUnitAmount('', true)).toBeUndefined();
  expect(parseUnitAmount('', false)).toBeNull();
  expect(parseUnitAmount('100', true)).toBe(10000);
  expect(parseUnitAmount('100', false)).toBe(10000);
  expect(parseUnitAmount('0', false)).toBeUndefined();
});
