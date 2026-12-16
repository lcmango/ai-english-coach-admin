import type {
  LessonCreditEventPage,
  LessonCreditGrant,
  LessonCreditGrantResult,
  StudentDetail,
  StudentPage,
  StudentQuery,
} from '@/types/students';

import { requestAdmin } from './admin-request';

export function listStudents(query: StudentQuery, signal: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    page_size: String(query.pageSize),
  });
  if (query.keyword) params.set('keyword', query.keyword);
  return requestAdmin<StudentPage>(`/students?${params}`, { signal });
}

export function getStudent(id: string, signal: AbortSignal) {
  return requestAdmin<StudentDetail>(`/students/${encodeURIComponent(id)}`, {
    signal,
  });
}

export function lookupCreditEvents(
  id: string,
  page: number,
  pageSize: number,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  return requestAdmin<LessonCreditEventPage>(
    `/students/${encodeURIComponent(id)}/lesson-credit-events?${params}`,
    { signal },
  );
}

export function grantLessonCredits(
  id: string,
  payload: LessonCreditGrant,
  idempotencyKey: string,
) {
  return requestAdmin<LessonCreditGrantResult>(
    `/students/${encodeURIComponent(id)}/lesson-credits/grants`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payload),
    },
  );
}
