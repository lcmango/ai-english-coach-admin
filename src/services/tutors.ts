import type {
  LessonPackage,
  LessonPackageInput,
  TutorDetail,
  TutorPage,
  TutorPricing,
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

/** 定价接口完整更新两个字段，不能将老师档案的其他字段传给后端。 */
export function updateTutorPricing(
  id: string,
  { unit_amount, purchase_enabled }: TutorPricing,
) {
  return requestAdmin<TutorDetail>(
    `/tutors/${encodeURIComponent(id)}/pricing`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unit_amount, purchase_enabled }),
    },
  );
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

function packagesPath(tutorId: string) {
  return `/tutors/${encodeURIComponent(tutorId)}/lesson-packages`;
}

export function listLessonPackages(tutorId: string, signal: AbortSignal) {
  return requestAdmin<LessonPackage[]>(packagesPath(tutorId), { signal });
}

export function saveLessonPackage(
  tutorId: string,
  input: LessonPackageInput,
  productId?: string,
) {
  const path = packagesPath(tutorId);
  // PUT replaces all fields, including for status changes. IDs belong only in the URL.
  const { subject, quantity, amount, is_active } = input;
  return requestAdmin<LessonPackage>(
    productId ? `${path}/${encodeURIComponent(productId)}` : path,
    {
      method: productId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, quantity, amount, is_active }),
    },
  );
}
