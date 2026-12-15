import { PageContainer } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Link, useIntl, useLocation, useModel, useParams } from '@umijs/max';
import { Alert, Button, Descriptions, Spin } from 'antd';
import { useState } from 'react';
import { getStudent, StudentRequestError } from '@/services/students';
import CreditEvents from './components/CreditEvents';
import GrantCredits from './components/GrantCredits';

export default function StudentDetailPage() {
  const { formatMessage, formatDate } = useIntl();
  const { id = '' } = useParams();
  const { search } = useLocation();
  const { initialState } = useModel('@@initialState');
  const adminId = initialState?.currentUser?.id;
  const [grantStudentId, setGrantStudentId] = useState<string>();
  const studentKey = ['admin-student', id] as const;
  const {
    data: student,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: studentKey,
    queryFn: ({ signal }) => getStudent(id, signal),
    retry: false,
    gcTime: 0,
  });
  const notFound =
    error instanceof StudentRequestError && [404, 422].includes(error.status);

  return (
    <PageContainer
      title={
        <h1 className="text-2xl font-semibold">
          {formatMessage({ id: 'students.details' })}
        </h1>
      }
      extra={
        // Carry the list query on the route so returning restores search and pagination.
        <Link to={{ pathname: '/students', search }}>
          {formatMessage({ id: 'students.back' })}
        </Link>
      }
    >
      {isPending && <Spin />}
      {error && (
        <Alert
          type={notFound ? 'warning' : 'error'}
          showIcon
          title={formatMessage({
            id: notFound ? 'students.notFound' : 'students.loadError',
          })}
          action={
            !notFound && (
              <Button onClick={() => refetch()}>
                {formatMessage({ id: 'students.retry' })}
              </Button>
            )
          }
        />
      )}
      {student && (
        <>
          <Descriptions
            bordered
            column={{ xs: 1, sm: 2 }}
            items={[
              {
                key: 'id',
                label: formatMessage({ id: 'students.id' }),
                children: student.id,
              },
              {
                key: 'username',
                label: formatMessage({ id: 'students.username' }),
                children: student.username || '—',
              },
              {
                key: 'displayName',
                label: formatMessage({ id: 'students.displayName' }),
                children: student.display_name?.trim() || '—',
              },
              {
                key: 'createdAt',
                label: formatMessage({ id: 'students.createdAt' }),
                children: formatDate(student.created_at, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }),
              },
            ]}
          />
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {formatMessage({ id: 'students.credits' })}
            </h2>
            {adminId && (
              <Button type="primary" onClick={() => setGrantStudentId(id)}>
                {formatMessage({ id: 'students.grant.title' })}
              </Button>
            )}
          </div>
          <Descriptions
            bordered
            column={{ xs: 1, sm: 3 }}
            items={(['available', 'frozen', 'consumed'] as const).map(
              (type) => ({
                key: type,
                label: formatMessage({ id: `students.credits.${type}` }),
                // Zero is a valid balance even for accounts without a credit record.
                children: formatMessage(
                  { id: 'students.creditCount' },
                  { count: student.lesson_credits[type] },
                ),
              }),
            )}
          />
          <CreditEvents key={id} studentId={id} />
          {adminId && grantStudentId === id && (
            <GrantCredits
              key={`${adminId}:${id}`}
              adminId={adminId}
              student={student}
              onClose={() => setGrantStudentId(undefined)}
            />
          )}
        </>
      )}
    </PageContainer>
  );
}
