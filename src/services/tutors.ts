import type {
  TutorDetail,
  TutorPage,
  TutorQuery,
  TutorSlot,
  TutorSlotQuery,
  TutorSummary,
} from '@/types/tutors';
import { requestAdmin } from './admin-request';

export function listTutors(query: TutorQuery, signal: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    page_size: String(query.pageSize),
  });
  if (query.keyword) params.set('keyword', query.keyword);
  // false explicitly filters to unpublished tutors. Only undefined means all tutors.
  if (query.isPublished !== undefined)
    params.set('is_published', String(query.isPublished));
  return requestAdmin<TutorPage<TutorSummary>>(`/tutors?${params}`, { signal });
}

export function getTutor(id: string, signal: AbortSignal) {
  return requestAdmin<TutorDetail>(`/tutors/${encodeURIComponent(id)}`, {
    signal,
  });
}

export function listTutorSlots(
  id: string,
  query: TutorSlotQuery,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(query.page),
    page_size: String(query.pageSize),
  });
  if (query.startsFrom) params.set('starts_from', query.startsFrom);
  // This endpoint filters by the slot's end, unlike the booking list's upper start bound.
  if (query.endsBefore) params.set('ends_before', query.endsBefore);
  return requestAdmin<TutorPage<TutorSlot>>(
    `/tutors/${encodeURIComponent(id)}/slots?${params}`,
    { signal },
  );
}
