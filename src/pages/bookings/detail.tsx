import { PageContainer } from '@ant-design/pro-components';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useIntl, useParams } from '@umijs/max';
import { Alert, Button, Descriptions } from 'antd';
import DetailBreadcrumb from '@/components/DetailBreadcrumb';
import DetailLoading from '@/components/DetailLoading';
import { useScheduleTime } from '@/hooks/useScheduleTime';
import { AdminRequestError } from '@/services/admin-request';
import { getBooking } from '@/services/bookings';
import { bookingLessonTypes } from '@/types/bookings';
import BookingStatusTag from './BookingStatusTag';
import { meetingLink } from './meeting-link';
import { bookingIdPattern } from './query';

export default function BookingDetailPage() {
  const { formatMessage } = useIntl();
  const { formatScheduleTime, timeZone } = useScheduleTime();
  const { lessonType: routeLessonType, id = '' } = useParams();
  const lessonType = bookingLessonTypes.find(
    (type) => type === routeLessonType,
  );
  const validBooking = lessonType && bookingIdPattern.test(id);

  const {
    data: booking,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin-booking', lessonType, id],
    queryFn: validBooking
      ? ({ signal }) => getBooking(lessonType, id, signal)
      : skipToken,
    retry: false,
    gcTime: 0,
  });

  const notFound =
    !validBooking ||
    (error instanceof AdminRequestError && [404, 422].includes(error.status));
  const link = booking && meetingLink(booking.meeting_url);
  const unrecorded = formatMessage({ id: 'bookings.details.unrecorded' });

  const detailTitle = formatMessage({ id: 'bookings.details' });

  return (
    <PageContainer
      title={false}
      header={{ style: { paddingBlock: 12 } }}
      breadcrumbRender={() => (
        <DetailBreadcrumb
          listPath="/bookings"
          listLabel={formatMessage({ id: 'menu.bookings' })}
          backLabel={formatMessage({ id: 'bookings.back' })}
          title={detailTitle}
        />
      )}
    >
      {notFound || error ? (
        <Alert
          type={notFound ? 'warning' : 'error'}
          showIcon
          title={formatMessage({
            id: notFound
              ? 'bookings.details.notFound'
              : 'bookings.details.loadError',
          })}
          action={
            !notFound && (
              <Button onClick={() => refetch()}>
                {formatMessage({ id: 'bookings.retry' })}
              </Button>
            )
          }
        />
      ) : isPending ? (
        <DetailLoading />
      ) : (
        booking && (
          <>
            <p className="mb-3 text-sm text-neutral-500">
              {formatMessage({ id: 'bookings.timeZone' }, { timeZone })}
            </p>
            <Descriptions
              bordered
              column={{ xs: 1, sm: 2 }}
              items={[
                {
                  key: 'id',
                  label: formatMessage({ id: 'bookings.details.id' }),
                  children: booking.id,
                },
                {
                  key: 'lessonType',
                  label: formatMessage({ id: 'bookings.lessonType' }),
                  children: formatMessage({
                    id: `bookings.lessonType.${booking.lesson_type}`,
                  }),
                },
                {
                  key: 'student',
                  label: formatMessage({ id: 'bookings.student' }),
                  children: booking.student_name,
                },
                {
                  key: 'tutor',
                  label: formatMessage({ id: 'bookings.tutor' }),
                  children: booking.tutor_name,
                },
                {
                  key: 'startsAt',
                  label: formatMessage({ id: 'bookings.startsAt' }),
                  children: formatScheduleTime(booking.starts_at),
                },
                {
                  key: 'endsAt',
                  label: formatMessage({ id: 'bookings.endsAt' }),
                  children: formatScheduleTime(booking.ends_at),
                },
                {
                  key: 'status',
                  label: formatMessage({ id: 'bookings.status' }),
                  children: <BookingStatusTag status={booking.status} />,
                },
              ]}
            />
            <h2 className="mt-8 mb-4 text-lg font-semibold">
              {formatMessage({ id: 'bookings.details.lessonAndSettlement' })}
            </h2>
            <Descriptions
              bordered
              column={{ xs: 1, sm: 2 }}
              items={[
                {
                  key: 'meetingUrl',
                  label: formatMessage({ id: 'bookings.details.meetingUrl' }),
                  children: link ? (
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {formatMessage({ id: 'bookings.details.openMeetingUrl' })}
                    </a>
                  ) : (
                    formatMessage({
                      id: booking.meeting_url
                        ? 'bookings.details.invalidMeetingUrl'
                        : 'bookings.details.noMeetingUrl',
                    })
                  ),
                },
                {
                  key: 'settlementResult',
                  label: formatMessage({
                    id: 'bookings.details.settlementResult',
                  }),
                  children: booking.settlement_result ? (
                    <BookingStatusTag status={booking.settlement_result} />
                  ) : (
                    unrecorded
                  ),
                },
                {
                  key: 'cancelledBy',
                  label: formatMessage({ id: 'bookings.details.cancelledBy' }),
                  // A cancelled trial can have a timestamp without a recorded actor.
                  children: booking.cancelled_by
                    ? formatMessage({
                        id: `bookings.details.cancelledBy.${booking.cancelled_by}`,
                      })
                    : unrecorded,
                },
                {
                  key: 'cancelledAt',
                  label: formatMessage({ id: 'bookings.details.cancelledAt' }),
                  children: booking.cancelled_at
                    ? formatScheduleTime(booking.cancelled_at)
                    : unrecorded,
                },
              ]}
            />
          </>
        )
      )}
    </PageContainer>
  );
}
