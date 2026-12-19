import { PageContainer } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useIntl, useModel, useParams } from '@umijs/max';
import { Alert, Button, Descriptions } from 'antd';
import { useState } from 'react';
import DetailBreadcrumb from '@/components/DetailBreadcrumb';
import DetailLoading from '@/components/DetailLoading';
import PaymentOrders from '@/components/PaymentOrders';
import { AdminRequestError } from '@/services/admin-request';
import { getStudent } from '@/services/students';
import CreditEvents from './components/CreditEvents';
import GrantCredits from './components/GrantCredits';

export default function StudentDetailPage() {
  const { formatMessage, formatDate } = useIntl();
  const { id = '' } = useParams();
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
    error instanceof AdminRequestError && [404, 422].includes(error.status);

  const detailTitle = formatMessage({ id: 'students.details' });

  return (
    <PageContainer
      title={false}
      header={{ style: { paddingBlock: 12 } }}
      breadcrumbRender={() => (
        <DetailBreadcrumb
          listPath="/students"
          listLabel={formatMessage({ id: 'menu.students' })}
          backLabel={formatMessage({ id: 'students.back' })}
          title={detailTitle}
        />
      )}
    >
      {isPending && <DetailLoading />}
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
          <h2 className="mt-8 mb-4 text-lg font-semibold">
            {formatMessage({ id: 'payments.history' })}
          </h2>
          <PaymentOrders key={student.id} filters={{ userId: student.id }} />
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
