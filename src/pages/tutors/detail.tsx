import { PageContainer } from '@ant-design/pro-components';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useIntl, useParams } from '@umijs/max';
import { Alert, Button, Descriptions } from 'antd';
import DetailBreadcrumb from '@/components/DetailBreadcrumb';
import DetailLoading from '@/components/DetailLoading';
import { AdminRequestError } from '@/services/admin-request';
import { getTutor } from '@/services/tutors';
import { TutorIdentity, TutorPublication } from './TutorIdentity';
import TutorSlots from './TutorSlots';

export default function TutorDetailPage() {
  const { formatMessage } = useIntl();
  const { id } = useParams();
  const {
    data: tutor,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['admin-tutor', id],
    queryFn: id ? ({ signal }) => getTutor(id, signal) : skipToken,
    retry: false,
    gcTime: 0,
  });
  const notFound =
    !id ||
    (error instanceof AdminRequestError && [404, 422].includes(error.status));

  const detailTitle = formatMessage({ id: 'tutors.details' });

  return (
    <PageContainer
      title={false}
      header={{ style: { paddingBlock: 12 } }}
      breadcrumbRender={() => (
        <DetailBreadcrumb
          listPath="/tutors/list"
          listLabel={formatMessage({ id: 'menu.tutors' })}
          backLabel={formatMessage({ id: 'tutors.back' })}
          title={detailTitle}
        />
      )}
    >
      {notFound || error ? (
        <Alert
          type={notFound ? 'warning' : 'error'}
          showIcon
          title={formatMessage({
            id: notFound ? 'tutors.notFound' : 'tutors.detailsError',
          })}
          action={
            !notFound && (
              <Button onClick={() => refetch()}>
                {formatMessage({ id: 'tutors.retry' })}
              </Button>
            )
          }
        />
      ) : isPending ? (
        <DetailLoading />
      ) : (
        tutor && (
          <>
            <Descriptions
              bordered
              column={{ xs: 1, sm: 2 }}
              items={[
                {
                  key: 'name',
                  label: formatMessage({ id: 'tutors.name' }),
                  children: <TutorIdentity tutor={tutor} />,
                },
                {
                  key: 'publication',
                  label: formatMessage({ id: 'tutors.publication' }),
                  children: <TutorPublication published={tutor.is_published} />,
                },
                {
                  key: 'id',
                  label: formatMessage({ id: 'tutors.id' }),
                  span: 'filled',
                  children: tutor.id,
                },
                {
                  key: 'bio',
                  label: formatMessage({ id: 'tutors.bio' }),
                  span: 'filled',
                  children: (
                    <span className="whitespace-pre-wrap">
                      {tutor.bio?.trim() ||
                        formatMessage({ id: 'tutors.noBio' })}
                    </span>
                  ),
                },
              ]}
            />
            <TutorSlots key={tutor.id} tutorId={tutor.id} />
          </>
        )
      )}
    </PageContainer>
  );
}
