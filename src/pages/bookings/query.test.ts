import { afterEach, describe, expect, it, vi } from 'vitest';
import { listBookings } from '@/services/bookings';
import { bookingLocation, readBookingLocation, toBookingQuery } from './query';

afterEach(() => vi.unstubAllGlobals());

describe('booking filters', () => {
  it('includes the entire end day in the browser timezone, even on a DST transition', () => {
    const query = toBookingQuery(
      { fromDate: '2026-03-08', toDate: '2026-03-08' },
      1,
      20,
    );

    expect(query.startsFrom).toBe(new Date(2026, 2, 8).toISOString());
    expect(query.startsBefore).toBe(new Date(2026, 2, 9).toISOString());
  });

  it('restores saved filters and can send only an upper time bound', () => {
    const filters = {
      toDate: '2026-12-15',
      lessonType: 'formal' as const,
      status: 'completed' as const,
      tutorId: 'df0d26bd-3553-415d-bb5a-d3bffb174dc7',
    };
    const location = readBookingLocation(bookingLocation(filters, 3, 50));

    expect(location).toEqual({ filters, page: 3, pageSize: 50 });
    expect(toBookingQuery(location.filters, 3, 50)).toMatchObject({
      startsFrom: undefined,
      startsBefore: new Date(2026, 11, 16).toISOString(),
    });
  });

  it('ignores malformed or inverted filters from a manually edited URL', () => {
    const params = new URLSearchParams({
      from: '2026-12-17',
      to: '2026-12-15',
      page: '-3',
      page_size: '101',
      lesson_type: 'other',
      student_id: 'lin',
    });

    expect(readBookingLocation(params)).toEqual({
      filters: {},
      page: 1,
      pageSize: 20,
    });
  });

  it('encodes timezone offsets and passes exact filters and pagination to the backend', async () => {
    const { signal } = new AbortController();
    const response = { items: [], total: 4 };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(response));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      listBookings(
        {
          page: 2,
          pageSize: 20,
          startsFrom: '2026-12-15T09:00:00+08:00',
          lessonType: 'trial',
          status: 'confirmed',
        },
        signal,
      ),
    ).resolves.toEqual(response);

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/admin/bookings?page=2&page_size=20&starts_from=2026-12-15T09%3A00%3A00%2B08%3A00&lesson_type=trial&status=confirmed',
      { signal, cache: 'no-store' },
    );
  });
});
