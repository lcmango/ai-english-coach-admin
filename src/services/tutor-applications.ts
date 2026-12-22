import type {
  ApplicationDetail,
  ApplicationItem,
  ApplicationStatus,
  ApplicationSummary,
  Review,
} from '@/types/tutor-applications';
import type { TutorPage } from '@/types/tutors';
import { requestAdmin } from './admin-request';

const path = '/tutor-applications';

export function listApplications(
  status: ApplicationStatus | 'all',
  page: number,
  pageSize: number,
  signal: AbortSignal,
  userId?: string,
) {
  const params = new URLSearchParams({
    status,
    page: String(page),
    page_size: String(pageSize),
  });
  if (userId) params.set('user_id', userId);
  return requestAdmin<TutorPage<ApplicationItem>>(`${path}?${params}`, {
    signal,
  });
}

export function getApplication(id: string, signal: AbortSignal) {
  return requestAdmin<ApplicationDetail>(`${path}/${encodeURIComponent(id)}`, {
    signal,
  });
}

export function reviewApplication(id: string, review: Review) {
  return requestAdmin<ApplicationSummary>(
    `${path}/${encodeURIComponent(id)}/review`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    },
  );
}
