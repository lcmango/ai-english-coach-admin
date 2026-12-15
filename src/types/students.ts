/** The API returns these fields for both the list and the detail view. */
export type StudentSummary = {
  id: string;
  username: string | null;
  display_name: string | null;
  created_at: string;
};

export type StudentQuery = {
  page: number;
  pageSize: number;
  keyword: string;
};

export type StudentPage = {
  items: StudentSummary[];
  /** Number of accounts matching the search before pagination. */
  total: number;
  page: number;
  page_size: number;
};

export type LessonCreditBalance = {
  available: number;
  frozen: number;
  consumed: number;
};

export type StudentDetail = StudentSummary & {
  lesson_credits: LessonCreditBalance;
};

export type LessonCreditGrant = {
  quantity: 1 | 4;
  reason: string;
};

/** Signed changes apply independently to the three balance categories. */
export type LessonCreditEvent = {
  id: string;
  booking_id: string | null;
  reference: string | null;
  phase: string;
  source: string;
  actor: string;
  reason: string | null;
  available_delta: number;
  frozen_delta: number;
  consumed_delta: number;
  created_at: string;
};

export type LessonCreditEventPage = Omit<StudentPage, 'items'> & {
  items: LessonCreditEvent[];
};

export type LessonCreditGrantResult = {
  event: LessonCreditEvent;
  lesson_credits: LessonCreditBalance;
};
