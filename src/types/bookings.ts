export const bookingLessonTypes = ['trial', 'formal'] as const;
export const bookingStatuses = [
  'confirmed',
  'cancelled',
  'completed',
  'student_no_show',
] as const;

export type BookingLessonType = (typeof bookingLessonTypes)[number];
export type BookingStatus = (typeof bookingStatuses)[number];

export type Booking = {
  id: string;
  lesson_type: BookingLessonType;
  student_id: string;
  student_name: string;
  tutor_id: string;
  tutor_name: string;
  /** Both timestamps include a timezone offset or the UTC suffix. */
  starts_at: string;
  ends_at: string;
  status: BookingStatus;
};

export type BookingDetail = Booking & {
  /** The current link for the booked slot, even for historical bookings. */
  meeting_url: string | null;
  cancelled_by: 'student' | 'tutor' | null;
  cancelled_at: string | null;
  settlement_result: Extract<
    BookingStatus,
    'completed' | 'student_no_show'
  > | null;
};

export type BookingQuery = {
  page: number;
  pageSize: number;
  startsFrom?: string;
  startsBefore?: string;
  lessonType?: BookingLessonType;
  status?: BookingStatus;
  studentId?: string;
  tutorId?: string;
};

export type BookingPage = {
  items: Booking[];
  /** Total matching records before pagination. */
  total: number;
};
