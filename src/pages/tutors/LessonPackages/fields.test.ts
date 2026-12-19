import { expect, it } from 'vitest';
import { validSubject } from './fields';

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
