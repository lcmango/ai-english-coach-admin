import dayjs from 'dayjs';
import {
  type BookingQuery,
  bookingLessonTypes,
  bookingStatuses,
} from '@/types/bookings';

import { localDayBounds } from '@/utils/calendar-range';

export type BookingFilters = Pick<
  BookingQuery,
  'lessonType' | 'status' | 'studentId' | 'tutorId'
> & {
  /** Date fields represent calendar days in the administrator's browser timezone. */
  fromDate?: string;
  toDate?: string;
};

export const bookingIdPattern = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

const dayFormat = 'YYYY-MM-DD';

function readInteger(value: string | null, fallback: number, max: number) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= max
    ? number
    : fallback;
}

function readDay(value: string | null) {
  return value && dayjs(value).format(dayFormat) === value ? value : undefined;
}

function readId(value: string | null) {
  const id = value?.trim();
  return id && bookingIdPattern.test(id) ? id : undefined;
}

export function readBookingLocation(params: URLSearchParams) {
  const fromDate = readDay(params.get('from'));
  const toDate = readDay(params.get('to'));
  const validRange = !fromDate || !toDate || fromDate <= toDate;
  const filters: BookingFilters = {
    fromDate: validRange ? fromDate : undefined,
    toDate: validRange ? toDate : undefined,
    lessonType: bookingLessonTypes.find(
      (value) => value === params.get('lesson_type'),
    ),
    status: bookingStatuses.find((value) => value === params.get('status')),
    studentId: readId(params.get('student_id')),
    tutorId: readId(params.get('tutor_id')),
  };

  return {
    filters,
    page: readInteger(params.get('page'), 1, 2_147_483_647),
    pageSize: readInteger(params.get('page_size'), 20, 100),
  };
}

export function bookingLocation(
  filters: BookingFilters,
  page: number,
  pageSize: number,
) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (filters.fromDate) params.set('from', filters.fromDate);
  if (filters.toDate) params.set('to', filters.toDate);
  if (filters.lessonType) params.set('lesson_type', filters.lessonType);
  if (filters.status) params.set('status', filters.status);
  if (filters.studentId) params.set('student_id', filters.studentId);
  if (filters.tutorId) params.set('tutor_id', filters.tutorId);
  return params;
}

/** The UI includes the last selected day. The API upper bound is exclusive. */
export function toBookingQuery(
  filters: BookingFilters,
  page: number,
  pageSize: number,
): BookingQuery {
  const { from, nextDay } = localDayBounds(filters.fromDate, filters.toDate);
  return {
    page,
    pageSize,
    lessonType: filters.lessonType,
    status: filters.status,
    studentId: filters.studentId,
    tutorId: filters.tutorId,
    startsFrom: from,
    startsBefore: nextDay,
  };
}
