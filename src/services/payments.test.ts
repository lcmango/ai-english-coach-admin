import { afterEach, expect, it, vi } from 'vitest';
import { listPayments, refundPayment } from './payments';

afterEach(() => vi.unstubAllGlobals());

it('fetches a lookahead row without skipping it on the next page', async () => {
  const rows = Array.from({ length: 21 }, (_, i) => ({
    out_trade_no: String(i),
  }));
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json(rows))
    .mockResolvedValueOnce(Response.json(rows.slice(20)));
  vi.stubGlobal('fetch', fetchMock);
  const signal = new AbortController().signal;
  const filters = { userId: 'student', orderNumber: 'P/1' };
  await expect(listPayments(filters, 1, signal)).resolves.toEqual({
    items: rows.slice(0, 20),
    hasNext: true,
  });
  await expect(listPayments(filters, 2, signal)).resolves.toEqual({
    items: rows.slice(20),
    hasNext: false,
  });
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/api/v1/admin/pay/orders?offset=20&limit=21&user_id=student&out_trade_no=P%2F1',
    { cache: 'no-store', signal },
  );
});

it('omits optional filters for all orders', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json([]));
  vi.stubGlobal('fetch', fetchMock);
  const signal = new AbortController().signal;
  await listPayments({}, 1, signal);
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/v1/admin/pay/orders?offset=0&limit=21',
    { cache: 'no-store', signal },
  );
});

it.each([
  ['  ', {}],
  [' 课时包退款 ', { reason: '课时包退款' }],
])('submits only the optional refund reason %s', async (reason, body) => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(Response.json({ status: 'refunding' }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(refundPayment('P/1', reason)).resolves.toEqual({
    status: 'refunding',
  });
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/v1/admin/pay/orders/P%2F1/refund',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(body),
    },
  );
});
