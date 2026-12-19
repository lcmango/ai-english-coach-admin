import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getTutor,
  listLessonPackages,
  listTutorSlots,
  listTutors,
  saveLessonPackage,
  updateTutorPricing,
} from './tutors';

afterEach(() => vi.unstubAllGlobals());

describe('admin tutors service', () => {
  const id = 'df0d26bd-3553-415d-bb5a-d3bffb174dc7';
  const signal = new AbortController().signal;
  const page = { items: [], total: 0 };
  const options = { cache: 'no-store', signal };

  it('sends false for unpublished tutors and omits the filter for all tutors', async () => {
    const fetchMock = vi.fn().mockImplementation(() => Response.json(page));
    vi.stubGlobal('fetch', fetchMock);

    await listTutors(
      { page: 2, pageSize: 20, keyword: 'Mia Lin', isPublished: false },
      signal,
    );
    await listTutors({ page: 1, pageSize: 20 }, signal);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/v1/admin/tutors?page=2&page_size=20&keyword=Mia+Lin&is_published=false',
      options,
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/v1/admin/tutors?page=1&page_size=20',
      options,
    );
  });

  it('reads a tutor profile by its ID and preserves a missing avatar and bio', async () => {
    const tutor = {
      id,
      name: 'Mia',
      avatar_url: null,
      bio: null,
      is_published: false,
    };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(tutor));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getTutor(id, signal)).resolves.toEqual(tutor);
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v1/admin/tutors/${id}`,
      options,
    );
  });

  it('sends the slot end boundary rather than a booking start-time upper bound', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(page));
    vi.stubGlobal('fetch', fetchMock);

    await listTutorSlots(
      id,
      {
        page: 1,
        pageSize: 50,
        startsFrom: '2026-12-16T09:00:00+08:00',
        endsBefore: '2026-12-17T00:00:00+08:00',
      },
      signal,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v1/admin/tutors/${id}/slots?page=1&page_size=50&starts_from=2026-12-16T09%3A00%3A00%2B08%3A00&ends_before=2026-12-17T00%3A00%3A00%2B08%3A00`,
      options,
    );
  });
});

it('lists all packages and writes only complete package fields under the selected tutor', async () => {
  const input = {
    subject: 'Alice',
    quantity: 10,
    amount: 89900,
    is_active: false,
  };
  const item = { ...input, id: 'product', tutor_id: 'alice' };
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json([item]))
    .mockResolvedValueOnce(Response.json(item, { status: 201 }))
    .mockResolvedValueOnce(Response.json({ ...item, is_active: true }));
  vi.stubGlobal('fetch', fetchMock);
  const signal = new AbortController().signal;
  const path = '/api/v1/admin/tutors/alice/lesson-packages';
  await expect(listLessonPackages('alice', signal)).resolves.toEqual([item]);
  await saveLessonPackage('alice', input);
  await saveLessonPackage('alice', { ...item, is_active: true }, item.id);
  expect(fetchMock).toHaveBeenNthCalledWith(1, path, {
    cache: 'no-store',
    signal,
  });
  const options = {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
  };
  expect(fetchMock).toHaveBeenNthCalledWith(2, path, {
    ...options,
    method: 'POST',
    body: JSON.stringify(input),
  });
  expect(fetchMock).toHaveBeenNthCalledWith(3, `${path}/product`, {
    ...options,
    method: 'PUT',
    body: JSON.stringify({ ...input, is_active: true }),
  });
});

it.each([
  { unit_amount: 10000, purchase_enabled: true },
  { unit_amount: 10000, purchase_enabled: false },
  { unit_amount: null, purchase_enabled: false },
])(
  'updates both pricing fields for the selected tutor: %j',
  async (pricing) => {
    const tutor = { id: 'alice', name: 'Alice', ...pricing };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(tutor));
    vi.stubGlobal('fetch', fetchMock);
    await expect(updateTutorPricing(tutor.id, tutor)).resolves.toEqual(tutor);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/admin/tutors/alice/pricing',
      {
        method: 'PUT',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pricing),
      },
    );
  },
);
