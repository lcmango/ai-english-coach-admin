import {
  PageContainer,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, Button, message, Segmented } from 'antd';
import { useState } from 'react';
import { listApplications } from '@/services/tutor-applications';
import type {
  ApplicationFilter,
  ApplicationItem,
} from '@/types/tutor-applications';
import ApplicationDrawer from './ApplicationDrawer';
import ApplicationStatusTag from './ApplicationStatusTag';

const statuses: ApplicationFilter[] = [
  'pending',
  'approved',
  'rejected',
  'withdrawn',
  'all',
];

export default function ApplicationsPage() {
  const { formatMessage, locale } = useIntl();
  const t = (key: string) => formatMessage({ id: `applications.${key}` });
  const [status, setStatus] = useState<ApplicationFilter>('pending');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [selected, setSelected] = useState<string>();
  const [messageApi, contextHolder] = message.useMessage();
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['admin-tutor-applications', status, page, size],
    queryFn: ({ signal }) => listApplications(status, page, size, signal),
    retry: false,
    gcTime: 0,
  });
  const columns: ProColumns<ApplicationItem>[] = [
    { title: t('name'), dataIndex: 'name' },
    { title: t('teaching_years'), dataIndex: 'teaching_years' },
    {
      title: t('status'),
      dataIndex: 'status',
      hideInTable: status !== 'all',
      render: (_, row) => <ApplicationStatusTag status={row.status} />,
    },
    {
      title: t('submitted_at'),
      dataIndex: 'submitted_at',
      render: (_, row) => new Date(row.submitted_at).toLocaleString(locale),
    },
    {
      title: t(
        status === 'all'
          ? 'processed_at'
          : status === 'withdrawn'
            ? 'withdrawn_at'
            : 'reviewed_at',
      ),
      key: 'processed_at',
      hideInTable: status === 'pending',
      render: (_, row) => {
        // 撤回没有审核记录，混合列表按每条申请的实际状态取时间。
        const time =
          row.status === 'withdrawn' ? row.withdrawn_at : row.reviewed_at;
        return time ? new Date(time).toLocaleString(locale) : '—';
      },
    },
    {
      title: t('reason'),
      dataIndex: 'rejection_reason',
      hideInTable: status !== 'rejected',
      ellipsis: true,
    },
    {
      title: formatMessage({ id: 'tutors.actions' }),
      key: 'actions',
      render: (_, row) => (
        <Button type="link" onClick={() => setSelected(row.id)}>
          {row.status === 'pending'
            ? t('review')
            : formatMessage({ id: 'tutors.view' })}
        </Button>
      ),
    },
  ];
  return (
    <PageContainer title={formatMessage({ id: 'menu.tutors.applications' })}>
      {contextHolder}
      <div className="mb-5 overflow-x-auto">
        <Segmented<ApplicationFilter>
          options={statuses.map((value) => ({ value, label: t(value) }))}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>
      {error ? (
        <Alert
          type="error"
          showIcon
          title={t('loadError')}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'tutors.retry' })}
            </Button>
          }
        />
      ) : (
        <ProTable<ApplicationItem>
          rowKey="id"
          search={false}
          options={false}
          columns={columns}
          loading={isFetching}
          dataSource={data?.items ?? []}
          scroll={{ x: 700 }}
          pagination={{
            current: page,
            pageSize: size,
            total: data?.total ?? 0,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            showTotal: (total) =>
              formatMessage({ id: 'applications.total' }, { total }),
            onChange: (next, nextSize) => {
              setPage(nextSize === size ? next : 1);
              setSize(nextSize);
            },
          }}
        />
      )}
      {selected && (
        <ApplicationDrawer
          key={selected}
          id={selected}
          onClose={() => setSelected(undefined)}
          onReviewed={(result) => {
            if (result !== 'conflict') {
              setSelected(undefined);
              void messageApi.success(
                t(result === 'approved' ? 'approveSuccess' : 'rejectSuccess'),
              );
            }
            // 待审末页仅剩一条时，审核后返回上一页。
            if (status === 'pending' && page > 1 && data?.items.length === 1)
              setPage(page - 1);
            else void refetch();
          }}
        />
      )}
    </PageContainer>
  );
}
