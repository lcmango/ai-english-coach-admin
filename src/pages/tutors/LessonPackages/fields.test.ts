import { expect, it } from 'vitest';
import { parseFen, validSubject, yuan } from './fields';

it('converts exact decimal prices within the backend integer range', () => {
  expect(parseFen('0.29')).toBe(29);
  expect(parseFen('899.9')).toBe(89990);
  for (const fen of [1, 89900, 2147483647])
    expect(parseFen(yuan(fen))).toBe(fen);
  for (const invalid of ['', '0', '-1', '0.001', '1e2', '21474836.48'])
    expect(parseFen(invalid)).toBeUndefined();
});

it('counts Unicode code points and rejects blank or forbidden names', () => {
  expect(validSubject('🎓'.repeat(64))).toBe(true);
  for (const invalid of [
    '  ',
    '课'.repeat(65),
    'A/B',
    'A=B',
    'A&B',
    'A\tB',
    'A\u007fB',
  ])
    expect(validSubject(invalid)).toBe(false);
});
