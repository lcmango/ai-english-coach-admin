import {
  PageContainer,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Link, useIntl, useSearchParams } from '@umijs/max';
import { Alert, Button, Input, Select } from 'antd';
import { useState } from 'react';
import { listTutors } from '@/services/tutors';
import type { TutorSummary } from '@/types/tutors';
import LessonPackages from './LessonPackages';
import { yuan } from './pricing';
import { TutorIdentity, TutorPublication } from './TutorIdentity';
import TutorPricingModal from './TutorPricingModal';

function readPageValue(value: string | null, fallback: number, max: number) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= max
    ? number
    : fallback;
}

export default function TutorsPage() {
  const { formatMessage } = useIntl();
  const [panel, setPanel] = useState<{
    type: 'pricing' | 'packages';
    tutor: TutorSummary;
  }>();
  const [params, setParams] = useSearchParams();
  const page = readPageValue(params.get('page'), 1, 2_147_483_647);
  const pageSize = readPageValue(params.get('page_size'), 20, 100);
  const keyword = [...(params.get('keyword') ?? '').trim()]
    .slice(0, 100)
    .join('');
  const publishFilter = params.get('is_published');
  const isPublished =
    publishFilter === 'true'
      ? true
      : publishFilter === 'false'
        ? false
        : undefined;

  function updateList(
    nextPage: number,
    nextSize: number,
    nextKeyword: string,
    nextPublished?: boolean,
  ) {
    // Store applied filters in the URL so returning from a profile restores the list.
    const next = new URLSearchParams({
      page: String(nextPage),
      page_size: String(nextSize),
    });
    if (nextKeyword) next.set('keyword', nextKeyword);
    if (nextPublished !== undefined)
      next.set('is_published', String(nextPublished));
    setParams(next);
  }

  const query = { page, pageSize, keyword, isPublished };
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['admin-tutors', query],
    queryFn: ({ signal }) => listTutors(query, signal),
    retry: false,
    gcTime: 0,
  });

  const columns: ProColumns<TutorSummary>[] = [
    {
      title: formatMessage({ id: 'tutors.name' }),
      dataIndex: 'name',
      render: (_, tutor) => <TutorIdentity tutor={tutor} />,
    },
    {
      title: formatMessage({ id: 'tutors.publication' }),
      dataIndex: 'is_published',
      render: (_, tutor) => <TutorPublication published={tutor.is_published} />,
    },
    {
      title: formatMessage({ id: 'tutors.pricing.amount' }),
      dataIndex: 'unit_amount',
      render: (_, tutor) =>
        tutor.unit_amount == null
          ? formatMessage({ id: 'tutors.pricing.unset' })
          : yuan(tutor.unit_amount),
    },
    {
      title: formatMessage({ id: 'tutors.pricing.status' }),
      dataIndex: 'purchase_enabled',
      render: (_, tutor) =>
        formatMessage({
          id: tutor.purchase_enabled
            ? 'tutors.pricing.open'
            : 'tutors.pricing.closed',
        }),
    },
    {
      title: formatMessage({ id: 'tutors.actions' }),
      key: 'actions',
      render: (_, tutor) => (
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={{ pathname: `/tutors/${tutor.id}`, search: params.toString() }}
          >
            {formatMessage({ id: 'tutors.view' })}
          </Link>
          <Button
            type="link"
            size="small"
            onClick={() => setPanel({ type: 'pricing', tutor })}
          >
            {formatMessage({ id: 'tutors.pricing.title' })}
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => setPanel({ type: 'packages', tutor })}
          >
            {formatMessage({ id: 'tutors.packages.title' })}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer
      title={
        <h1 className="text-2xl font-semibold">
          {formatMessage({ id: 'menu.tutors' })}
        </h1>
      }
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <Input.Search
          key={keyword}
          className="max-w-sm"
          allowClear
          maxLength={100}
          defaultValue={keyword}
          aria-label={formatMessage({ id: 'tutors.searchPlaceholder' })}
          placeholder={formatMessage({ id: 'tutors.searchPlaceholder' })}
          enterButton={
            <Button type="primary">
              {formatMessage({ id: 'tutors.search' })}
            </Button>
          }
          onSearch={(value) =>
            updateList(1, pageSize, value.trim(), isPublished)
          }
        />
        <Select
          aria-label={formatMessage({ id: 'tutors.publication' })}
          className="min-w-40"
          value={isPublished === undefined ? 'all' : String(isPublished)}
          options={[
            { value: 'all', label: formatMessage({ id: 'tutors.all' }) },
            { value: 'true', label: formatMessage({ id: 'tutors.published' }) },
            {
              value: 'false',
              label: formatMessage({ id: 'tutors.unpublished' }),
            },
          ]}
          onChange={(value) =>
            updateList(
              1,
              pageSize,
              keyword,
              value === 'all' ? undefined : value === 'true',
            )
          }
        />
      </div>
      {error ? (
        <Alert
          type="error"
          showIcon
          title={formatMessage({ id: 'tutors.loadError' })}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'tutors.retry' })}
            </Button>
          }
        />
      ) : (
        <ProTable<TutorSummary>
          search={false}
          options={false}
          rowKey="id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText:
              data && page > 1 && !data.items.length ? (
                <Button
                  type="link"
                  onClick={() => updateList(1, pageSize, keyword, isPublished)}
                >
                  {formatMessage({ id: 'tutors.firstPage' })}
                </Button>
              ) : (
                formatMessage({ id: 'tutors.empty' })
              ),
          }}
          pagination={
            data && (page === 1 || data.items.length)
              ? {
                  current: page,
                  pageSize,
                  total: data.total,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50, 100],
                  showTotal: (total) =>
                    formatMessage({ id: 'tutors.total' }, { total }),
                  onChange: (nextPage, nextSize) =>
                    updateList(
                      nextSize === pageSize ? nextPage : 1,
                      nextSize,
                      keyword,
                      isPublished,
                    ),
                }
              : false
          }
        />
      )}
      {panel?.type === 'pricing' && (
        <TutorPricingModal
          key={panel.tutor.id}
          tutor={panel.tutor}
          onClose={() => setPanel(undefined)}
        />
      )}
      {panel?.type === 'packages' && (
        <LessonPackages
          key={panel.tutor.id}
          tutor={panel.tutor}
          onClose={() => setPanel(undefined)}
        />
      )}
    </PageContainer>
  );
}
