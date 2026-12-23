import { afterEach, expect, it, vi } from 'vitest';
import {
  getApplication,
  listApplications,
  reviewApplication,
} from './tutor-applications';

afterEach(() => vi.unstubAllGlobals());

const path = '/api/v1/admin/tutor-applications';

it.each(['rejected', 'withdrawn', 'all'] as const)(
  'filters %s applications by status and loads private details without caching',
  async (status) => {
    const fetchMock = vi.fn(() => Response.json({}));
    vi.stubGlobal('fetch', fetchMock);
    const signal = new AbortController().signal;
    await listApplications(status, 2, 50, signal);
    await getApplication('snapshot', signal);
    expect(fetchMock.mock.calls).toEqual([
      [
        `${path}?status=${status}&page=2&page_size=50`,
        { cache: 'no-store', signal },
      ],
      [`${path}/snapshot`, { cache: 'no-store', signal }],
    ]);
  },
);

it('loads all submissions for the applicant across review statuses', async () => {
  const fetchMock = vi.fn(() => Response.json({}));
  vi.stubGlobal('fetch', fetchMock);
  const signal = new AbortController().signal;
  await listApplications('all', 2, 10, signal, 'applicant');
  expect(fetchMock).toHaveBeenCalledWith(
    `${path}?status=all&page=2&page_size=10&user_id=applicant`,
    { cache: 'no-store', signal },
  );
});

it('reviews the selected snapshot and sends a reason only for rejection', async () => {
  const fetchMock = vi.fn(() => Response.json({}));
  vi.stubGlobal('fetch', fetchMock);
  await reviewApplication('first', {
    decision: 'rejected',
    rejection_reason: 'Missing pages',
  });
  await reviewApplication('second', { decision: 'approved' });
  const options = {
    cache: 'no-store',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  };
  expect(fetchMock.mock.calls).toEqual([
    [
      `${path}/first/review`,
      {
        ...options,
        body: '{"decision":"rejected","rejection_reason":"Missing pages"}',
      },
    ],
    [`${path}/second/review`, { ...options, body: '{"decision":"approved"}' }],
  ]);
});

it('preserves review conflicts for the list refresh', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 409 }));
  await expect(
    reviewApplication('stale', { decision: 'approved' }),
  ).rejects.toMatchObject({ status: 409 });
});
