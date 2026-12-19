import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import {
  Alert,
  Button,
  Descriptions,
  Table,
  type TableColumnsType,
  Tag,
} from 'antd';
import { useState } from 'react';
import { listPayments } from '@/services/payments';
import type { AdminPayment, PaymentFilters } from '@/types/payments';

const colors = {
  pending: 'gold',
  paid: 'green',
  closed: 'default',
  refunding: 'processing',
  refunded: 'purple',
};

type Props = {
  filters: PaymentFilters;
  /** 学员详情只读，只有支付管理页提供退款操作。 */
  onRefund?: (order: AdminPayment) => void;
};

/** 每次购买可能切换渠道生成多笔订单，按支付单号区分，不能按购买编号合并。 */
export default function PaymentOrders({ filters, onRefund }: Props) {
  const { formatMessage, formatDate } = useIntl();
  const label = (key: string) => formatMessage({ id: `payments.${key}` });
  const date = (value: string | null) =>
    value
      ? formatDate(value, { dateStyle: 'medium', timeStyle: 'medium' })
      : '—';
  const [page, setPage] = useState(1);
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['admin-payments', filters, page],
    queryFn: ({ signal }) => listPayments(filters, page, signal),
    retry: false,
    gcTime: 0,
  });
  const columns: TableColumnsType<AdminPayment> = [
    {
      title: label('order'),
      dataIndex: 'out_trade_no',
      width: 220,
      render: (value: string) => <span className="break-all">{value}</span>,
    },
    {
      title: label('subject'),
      dataIndex: 'subject',
      render: (value: string) => <span className="break-all">{value}</span>,
    },
    {
      title: label('amount'),
      dataIndex: 'amount',
      align: 'right',
      render: (fen: number) => (fen / 100).toFixed(2),
    },
    { title: label('channel'), dataIndex: 'channel', render: label },
    {
      title: label('status'),
      dataIndex: 'status',
      render: (status: AdminPayment['status']) => (
        <Tag color={colors[status]}>{label(status)}</Tag>
      ),
    },
    { title: label('created'), dataIndex: 'created_at', render: date },
  ];
  if (onRefund)
    columns.push({
      title: label('action'),
      key: 'actions',
      render: (_, order) =>
        order.status === 'paid' ? (
          <Button
            danger
            size="small"
            disabled={isFetching}
            onClick={() => onRefund(order)}
          >
            {label('refund')}
          </Button>
        ) : (
          '—'
        ),
    });
  // 对账信息按需展开，旧订单的空字段保留占位，避免误显示为零课时。
  function details(order: AdminPayment) {
    const fields: [string, string | number | null][] = [
      ['user', order.user_id],
      ['tutor', order.tutor_id],
      ['quantity', order.quantity],
      ['purchase', order.purchase_id],
      ['product', order.product_id],
      ['gateway', order.order_no],
      ['trade', order.trade_no],
      ['paidAt', date(order.paid_at)],
      ['expires', date(order.expire_at)],
      ['reason', order.refund_reason],
    ];
    return (
      <Descriptions
        size="small"
        column={{ xs: 1, md: 2 }}
        items={fields.map(([key, value]) => ({
          key,
          label: label(key),
          children: <span className="break-all">{value ?? '—'}</span>,
        }))}
      />
    );
  }
  return (
    <>
      {error ? (
        <Alert type="error" showIcon title={label('loadError')} />
      ) : (
        <Table<AdminPayment>
          rowKey="out_trade_no"
          columns={columns}
          dataSource={data?.items}
          loading={isFetching}
          expandable={{ expandedRowRender: details }}
          pagination={false}
          scroll={{ x: 1050 }}
        />
      )}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        <Button loading={isFetching} onClick={() => refetch()}>
          {label('refresh')}
        </Button>
        <Button
          disabled={isFetching || page === 1}
          onClick={() => setPage(page - 1)}
        >
          {label('previous')}
        </Button>
        {formatMessage({ id: 'payments.page' }, { page })}
        <Button
          disabled={isFetching || !data?.hasNext}
          onClick={() => setPage(page + 1)}
        >
          {label('next')}
        </Button>
      </div>
    </>
  );
}
