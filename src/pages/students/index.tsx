import {
  PageContainer,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Link, useIntl, useModel, useSearchParams } from '@umijs/max';
import { Alert, Button, Input } from 'antd';
import { useState } from 'react';
import { listStudents } from '@/services/students';
import type { StudentSummary } from '@/types/students';
import GrantCredits from './components/GrantCredits';

function readPageParam(value: string | null, fallback: number, max: number) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= max
    ? number
    : fallback;
}

export default function StudentsPage() {
  const { formatMessage, formatDate } = useIntl();
  const [params, setParams] = useSearchParams();
  const { initialState } = useModel('@@initialState');
  const adminId = initialState?.currentUser?.id;
  const [grantStudent, setGrantStudent] = useState<StudentSummary>();

  // Keep the submitted search and page in the URL so Back restores the list.
  const page = readPageParam(params.get('page'), 1, 2_147_483_647);
  const pageSize = readPageParam(params.get('page_size'), 20, 100);
  const keyword = [...(params.get('keyword') ?? '').trim()]
    .slice(0, 32)
    .join('');

  function updateList(
    nextPage: number,
    nextPageSize: number,
    nextKeyword: string,
  ) {
    const next = new URLSearchParams({
      page: String(nextPage),
      page_size: String(nextPageSize),
    });
    if (nextKeyword) next.set('keyword', nextKeyword);
    setParams(next);
  }

  const { data, isFetching, error, refetch } = useQuery({
    // The key isolates each search/page, and the signal cancels abandoned requests.
    queryKey: ['admin-students', page, pageSize, keyword],
    queryFn: ({ signal }) => listStudents({ page, pageSize, keyword }, signal),
    retry: false,
    gcTime: 0,
  });

  const columns: ProColumns<StudentSummary>[] = [
    {
      title: formatMessage({ id: 'students.username' }),
      dataIndex: 'username',
      render: (_, student) => student.username || '—',
    },
    {
      title: formatMessage({ id: 'students.displayName' }),
      dataIndex: 'display_name',
      render: (_, student) => student.display_name?.trim() || '—',
    },
    {
      title: formatMessage({ id: 'students.createdAt' }),
      dataIndex: 'created_at',
      render: (_, student) =>
        formatDate(student.created_at, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
    },
    {
      title: formatMessage({ id: 'students.actions' }),
      key: 'actions',
      render: (_, student) => (
        <div className="flex flex-wrap items-center gap-4">
          {adminId && (
            <Button
              type="link"
              className="px-0"
              onClick={() => setGrantStudent(student)}
            >
              {formatMessage({ id: 'students.grant.title' })}
            </Button>
          )}
          <Link
            to={{
              pathname: `/students/${student.id}`,
              search: params.toString(),
            }}
          >
            {formatMessage({ id: 'students.view' })}
          </Link>
        </div>
      ),
    },
  ];

  return (
    <PageContainer
      title={
        <h1 className="text-2xl font-semibold">
          {formatMessage({ id: 'menu.students' })}
        </h1>
      }
    >
      <Input.Search
        key={keyword}
        aria-label={formatMessage({ id: 'students.searchPlaceholder' })}
        placeholder={formatMessage({ id: 'students.searchPlaceholder' })}
        enterButton={
          <Button type="primary">
            {formatMessage({ id: 'students.search' })}
          </Button>
        }
        className="mb-5 max-w-sm"
        maxLength={32}
        allowClear
        defaultValue={keyword}
        onSearch={(value) => updateList(1, pageSize, value.trim())}
      />
      {error ? (
        <Alert
          type="error"
          showIcon
          title={formatMessage({ id: 'students.loadError' })}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'students.retry' })}
            </Button>
          }
        />
      ) : (
        <ProTable<StudentSummary>
          search={false}
          options={false}
          rowKey="id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText:
              data && page > 1 && data.items.length === 0 ? (
                <Button
                  type="link"
                  onClick={() => updateList(1, pageSize, keyword)}
                >
                  {formatMessage({ id: 'students.firstPage' })}
                </Button>
              ) : (
                formatMessage({ id: 'students.empty' })
              ),
          }}
          pagination={
            data && (page === 1 || data.items.length)
              ? {
                  // The server owns the total and returns only the requested page.
                  current: page,
                  pageSize,
                  total: data.total,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50, 100],
                  showTotal: (total) =>
                    formatMessage({ id: 'students.total' }, { total }),
                  onChange: (nextPage, nextPageSize) =>
                    updateList(
                      nextPageSize === pageSize ? nextPage : 1,
                      nextPageSize,
                      keyword,
                    ),
                }
              : false
          }
        />
      )}
      {adminId && grantStudent && (
        <GrantCredits
          key={`${adminId}:${grantStudent.id}`}
          adminId={adminId}
          student={grantStudent}
          onClose={() => setGrantStudent(undefined)}
        />
      )}
    </PageContainer>
  );
}
