import type {
  BookingDetail,
  BookingLessonType,
  BookingPage,
  BookingQuery,
} from '@/types/bookings';
import { requestAdmin } from './admin-request';

export function listBookings(query: BookingQuery, signal: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    page_size: String(query.pageSize),
  });

  // URLSearchParams encodes offsets such as +08:00 so the API receives the plus sign.
  if (query.startsFrom) params.set('starts_from', query.startsFrom);
  if (query.startsBefore) params.set('starts_before', query.startsBefore);
  if (query.lessonType) params.set('lesson_type', query.lessonType);
  if (query.status) params.set('status', query.status);
  if (query.studentId) params.set('student_id', query.studentId);
  if (query.tutorId) params.set('tutor_id', query.tutorId);

  return requestAdmin<BookingPage>(`/bookings?${params}`, { signal });
}

export function getBooking(
  lessonType: BookingLessonType,
  id: string,
  signal: AbortSignal,
) {
  // Trial and regular bookings have separate IDs, so both path segments are required.
  return requestAdmin<BookingDetail>(
    `/bookings/${lessonType}/${encodeURIComponent(id)}`,
    { signal },
  );
}
