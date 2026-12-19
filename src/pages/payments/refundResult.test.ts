import { expect, it } from 'vitest';
import { refundResult } from './refundResult';

it('only reports success for confirmed refunds', () => {
  expect(refundResult('refunded')).toBe('success');
  expect(refundResult('refunding')).toBe('processing');
  expect(refundResult('paid')).toBe('failed');
  expect(refundResult()).toBe('failed');
});

it('separates unknown gateway results from explicit rejection and conflicts', () => {
  expect(refundResult(undefined, 502)).toBe('processing');
  expect(refundResult(undefined, 400)).toBe('rejected');
  expect(refundResult(undefined, 409)).toBe('conflict');
});
