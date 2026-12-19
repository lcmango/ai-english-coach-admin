import type { BookingLessonType } from './bookings';

export type TutorSummary = {
  /** Tutor profile ID, also used by bookings as tutor_id. */
  id: string;
  name: string;
  avatar_url: string | null;
  is_published: boolean;
};

export type TutorDetail = TutorSummary & {
  bio: string | null;
};

export type TutorQuery = {
  page: number;
  pageSize: number;
  keyword?: string;
  isPublished?: boolean;
};

export type TutorSlotQuery = {
  page: number;
  pageSize: number;
  startsFrom?: string;
  endsBefore?: string;
};

export type TutorSlotStatus =
  | 'started'
  | 'occupied'
  | 'closed'
  | 'unpublished'
  | 'outside_booking_window'
  | 'available';

export type TutorSlot = {
  id: string;
  lesson_type: BookingLessonType;
  starts_at: string;
  ends_at: string;
  status: TutorSlotStatus;
};

export type TutorPage<T> = {
  items: T[];
  /** Number of matching records before pagination. */
  total: number;
};

export type LessonPackageInput = {
  subject: string;
  quantity: number;
  /** Total price in CNY fen. */
  amount: number;
  is_active: boolean;
};

export type LessonPackage = LessonPackageInput & {
  id: string;
  tutor_id: string;
};
