import { afterEach, describe, expect, it, vi } from 'vitest';
import { getBooking } from '@/services/bookings';
import { meetingLink } from './meeting-link';

afterEach(() => vi.unstubAllGlobals());

describe('booking details', () => {
  const id = '76fe5da3-0d9d-4079-8c80-2ddaf35bec95';

  it('passes the course type and booking ID separately, preserving missing fields', async () => {
    const signal = new AbortController().signal;
    const detail = {
      id,
      lesson_type: 'trial',
      student_id: '2d4740f9-c590-44ad-8f9e-1fe52b6ee6fc',
      student_name: 'Lin',
      tutor_id: 'df0d26bd-3553-415d-bb5a-d3bffb174dc7',
      tutor_name: 'Mia',
      starts_at: '2026-12-15T01:00:00Z',
      ends_at: '2026-12-15T01:25:00Z',
      status: 'cancelled',
      meeting_url: null,
      cancelled_by: null,
      cancelled_at: '2026-12-14T08:00:00Z',
      settlement_result: null,
    };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(detail));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getBooking('trial', id, signal)).resolves.toEqual(detail);
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v1/admin/bookings/trial/${id}`,
      { signal, cache: 'no-store' },
    );
  });

  it('keeps a missing booking distinct from a retryable error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 404 })),
    );

    await expect(
      getBooking('formal', id, new AbortController().signal),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('accepts absolute meeting links and rejects unsupported schemes', () => {
    expect(meetingLink('https://meet.example.com/lesson?room=1')).toBe(
      'https://meet.example.com/lesson?room=1',
    );
    expect(meetingLink(null)).toBeUndefined();
    expect(meetingLink('/local/path')).toBeUndefined();
    expect(meetingLink('javascript:void(0)')).toBeUndefined();
  });
});
