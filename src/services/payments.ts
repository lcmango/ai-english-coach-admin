import type { AdminPayment, Payment, PaymentFilters } from '@/types/payments';
import { requestAdmin } from './admin-request';

export const paymentPageSize = 20;

/** 运营接口只返回数组，多取一条判断是否还有下一页，偏移量仍按展示条数计算。 */
export async function listPayments(
  filters: PaymentFilters,
  page: number,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    offset: String((page - 1) * paymentPageSize),
    limit: String(paymentPageSize + 1),
  });
  if (filters.userId) params.set('user_id', filters.userId);
  if (filters.orderNumber) params.set('out_trade_no', filters.orderNumber);
  const rows = await requestAdmin<AdminPayment[]>(`/pay/orders?${params}`, {
    signal,
  });
  return {
    items: rows.slice(0, paymentPageSize),
    hasNext: rows.length > paymentPageSize,
  };
}

/** 以商户支付单号原路全退。金额和可退课时由后端核验，空原因沿用后台默认值。 */
export function refundPayment(orderNumber: string, reason: string) {
  const trimmed = reason.trim();
  return requestAdmin<Payment>(
    `/pay/orders/${encodeURIComponent(orderNumber)}/refund`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trimmed ? { reason: trimmed } : {}),
    },
  );
}
