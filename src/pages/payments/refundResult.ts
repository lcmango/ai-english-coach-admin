import type { Payment } from '@/types/payments';

/** HTTP 200 也可能仍在处理中。只有明确的 refunded 才能向运营人员报告成功。 */
export function refundResult(status?: Payment['status'], httpStatus?: number) {
  if (status === 'refunded') return 'success';
  // 502 可能发生在后台已登记退款之后，不能提示重新提交。
  if (status === 'refunding' || httpStatus === 502) return 'processing';
  if (httpStatus === 400) return 'rejected';
  if (httpStatus === 409) return 'conflict';
  return 'failed';
}
