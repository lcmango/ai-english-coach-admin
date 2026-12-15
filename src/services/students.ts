import type {
  LessonCreditEventPage,
  LessonCreditGrant,
  LessonCreditGrantResult,
  StudentDetail,
  StudentPage,
  StudentQuery,
} from '@/types/students';

export class StudentRequestError extends Error {
  constructor(readonly status: number) {
    super(`Student request failed (${status})`);
  }
}

/** These same-origin requests use the admin cookie and must never be cached. */
async function requestStudents<T>(
  path: string,
  options: RequestInit,
): Promise<T> {
  const response = await fetch(`/api/v1/admin/students${path}`, {
    ...options,
    cache: 'no-store',
  });

  if (response.status === 401 && !options.signal?.aborted) {
    // A full navigation clears the expired administrator state in Umi.
    const { pathname, search, hash } = window.location;
    const redirect = encodeURIComponent(pathname + search + hash);
    window.location.replace(`/user/login?redirect=${redirect}`);
  }

  if (!response.ok) throw new StudentRequestError(response.status);
  return response.json();
}

export function listStudents(query: StudentQuery, signal: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    page_size: String(query.pageSize),
  });
  if (query.keyword) params.set('keyword', query.keyword);
  return requestStudents<StudentPage>(`?${params}`, { signal });
}

export function getStudent(id: string, signal: AbortSignal) {
  return requestStudents<StudentDetail>(`/${encodeURIComponent(id)}`, {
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
  return requestStudents<LessonCreditEventPage>(
    `/${encodeURIComponent(id)}/lesson-credit-events?${params}`,
    { signal },
  );
}

export function grantLessonCredits(
  id: string,
  payload: LessonCreditGrant,
  idempotencyKey: string,
) {
  return requestStudents<LessonCreditGrantResult>(
    `/${encodeURIComponent(id)}/lesson-credits/grants`,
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
