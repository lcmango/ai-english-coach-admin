/** 退款接口返回基础订单。历史订单可能早于老师课时包功能上线。 */
export type Payment = {
  out_trade_no: string;
  purchase_id: string;
  product_id: string;
  tutor_id: string | null;
  quantity: number | null;
  subject: string;
  /** 订单创建时的整包价格，单位为分，不能使用当前课时包价格回算。 */
  amount: number;
  channel: 'wechat' | 'alipay';
  status: 'pending' | 'paid' | 'closed' | 'refunding' | 'refunded';
  created_at: string;
  paid_at: string | null;
  expire_at: string | null;
};

/** 只有运营查单接口附带下列对账字段。 */
export type AdminPayment = Payment & {
  user_id: string;
  order_no: string | null;
  trade_no: string | null;
  refund_reason: string | null;
};

export type PaymentFilters = { userId?: string; orderNumber?: string };
