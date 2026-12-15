import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import type { TableColumnsType } from 'antd';
import { Alert, Button, Table } from 'antd';
import { useState } from 'react';
import { lookupCreditEvents } from '@/services/students';
import type { LessonCreditEvent } from '@/types/students';

export function creditEventsKey(studentId: string) {
  return ['admin-student-credit-events', studentId] as const;
}

export default function CreditEvents({ studentId }: { studentId: string }) {
  const { formatMessage, formatDate, formatNumber } = useIntl();
  const [{ page, pageSize }, setPage] = useState({ page: 1, pageSize: 20 });
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: [...creditEventsKey(studentId), page, pageSize],
    queryFn: ({ signal }) =>
      lookupCreditEvents(studentId, page, pageSize, signal),
    retry: false,
    gcTime: 0,
  });

  const columns: TableColumnsType<LessonCreditEvent> = [
    {
      title: formatMessage({ id: 'students.creditEvents.time' }),
      dataIndex: 'created_at',
      render: (value: string) =>
        formatDate(value, { dateStyle: 'medium', timeStyle: 'short' }),
    },
    {
      title: formatMessage({ id: 'students.creditEvents.source' }),
      dataIndex: 'source',
      render: (value: string) =>
        formatMessage({
          id: `students.creditEvents.source.${value}`,
          defaultMessage: value,
        }),
    },
    ...(['available', 'frozen', 'consumed'] as const).map((category) => ({
      title: formatMessage({ id: `students.credits.${category}` }),
      dataIndex: `${category}_delta`,
      align: 'right' as const,
      // Positive and negative values are changes, rather than running balances.
      render: (value: number) =>
        formatNumber(value, { signDisplay: 'exceptZero' }),
    })),
    {
      title: formatMessage({ id: 'students.creditEvents.actor' }),
      dataIndex: 'actor',
    },
    {
      title: formatMessage({ id: 'students.creditEvents.reason' }),
      dataIndex: 'reason',
      width: 260,
      render: (value: string | null) => (
        <span style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
          {value || '—'}
        </span>
      ),
    },
  ];

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-lg font-semibold">
        {formatMessage({ id: 'students.creditEvents.title' })}
      </h2>
      {error ? (
        <Alert
          type="error"
          showIcon
          title={formatMessage({ id: 'students.creditEvents.loadError' })}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'students.retry' })}
            </Button>
          }
        />
      ) : (
        <Table<LessonCreditEvent>
          rowKey="id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: formatMessage({ id: 'students.creditEvents.empty' }),
          }}
          pagination={
            data
              ? {
                  current: page,
                  pageSize,
                  total: data.total,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50, 100],
                  showTotal: (total) =>
                    formatMessage(
                      { id: 'students.creditEvents.total' },
                      { total },
                    ),
                  onChange: (nextPage, nextPageSize) =>
                    setPage({
                      page: nextPageSize === pageSize ? nextPage : 1,
                      pageSize: nextPageSize,
                    }),
                }
              : false
          }
        />
      )}
    </section>
  );
}
