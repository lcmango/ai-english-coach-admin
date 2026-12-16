import {
  PageContainer,
  type ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Link, useIntl, useSearchParams } from '@umijs/max';
import { Alert, Button } from 'antd';
import { useScheduleTime } from '@/hooks/useScheduleTime';
import { listBookings } from '@/services/bookings';
import type { Booking } from '@/types/bookings';
import BookingFiltersForm from './BookingFiltersForm';
import BookingStatusTag from './BookingStatusTag';
import {
  type BookingFilters,
  bookingLocation,
  readBookingLocation,
  toBookingQuery,
} from './query';

export default function BookingsPage() {
  const { formatMessage } = useIntl();
  const { formatScheduleTime, timeZone } = useScheduleTime();
  const [params, setParams] = useSearchParams();
  const { filters, page, pageSize } = readBookingLocation(params);
  const query = toBookingQuery(filters, page, pageSize);

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['admin-bookings', query],
    queryFn: ({ signal }) => listBookings(query, signal),
    retry: false,
    gcTime: 0,
  });

  // A new filter starts at page one. Paging keeps the exact applied filter set.
  function applyFilters(next: BookingFilters) {
    setParams(bookingLocation(next, 1, pageSize));
  }

  const columns: ProColumns<Booking>[] = [
    {
      title: formatMessage({ id: 'bookings.lessonType' }),
      dataIndex: 'lesson_type',
      render: (_, booking) =>
        formatMessage({ id: `bookings.lessonType.${booking.lesson_type}` }),
    },
    {
      title: formatMessage({ id: 'bookings.student' }),
      dataIndex: 'student_name',
      render: (_, booking) => (
        <Button
          type="link"
          className="px-0"
          aria-label={formatMessage(
            { id: 'bookings.filterStudent' },
            { name: booking.student_name },
          )}
          onClick={() =>
            applyFilters({ ...filters, studentId: booking.student_id })
          }
        >
          {booking.student_name}
        </Button>
      ),
    },
    {
      title: formatMessage({ id: 'bookings.tutor' }),
      dataIndex: 'tutor_name',
      render: (_, booking) => (
        <Button
          type="link"
          className="px-0"
          aria-label={formatMessage(
            { id: 'bookings.filterTutor' },
            { name: booking.tutor_name },
          )}
          onClick={() =>
            applyFilters({ ...filters, tutorId: booking.tutor_id })
          }
        >
          {booking.tutor_name}
        </Button>
      ),
    },
    {
      title: formatMessage({ id: 'bookings.startsAt' }),
      dataIndex: 'starts_at',
      render: (_, booking) => formatScheduleTime(booking.starts_at),
    },
    {
      title: formatMessage({ id: 'bookings.endsAt' }),
      dataIndex: 'ends_at',
      render: (_, booking) => formatScheduleTime(booking.ends_at),
    },
    {
      title: formatMessage({ id: 'bookings.status' }),
      dataIndex: 'status',
      render: (_, booking) => <BookingStatusTag status={booking.status} />,
    },
    {
      title: formatMessage({ id: 'bookings.actions' }),
      key: 'actions',
      render: (_, booking) => (
        <Link
          to={{
            pathname: `/bookings/${booking.lesson_type}/${booking.id}`,
            search: params.toString(),
          }}
        >
          {formatMessage({ id: 'bookings.view' })}
        </Link>
      ),
    },
  ];

  return (
    <PageContainer
      title={
        <h1 className="text-2xl font-semibold">
          {formatMessage({ id: 'menu.bookings' })}
        </h1>
      }
    >
      <BookingFiltersForm
        // Browser back/forward restores applied filters without resetting unsaved edits on paging.
        key={bookingLocation(filters, 1, 20).toString()}
        filters={filters}
        onApply={applyFilters}
      />
      <p className="mb-3 text-sm text-neutral-500">
        {formatMessage({ id: 'bookings.timeZone' }, { timeZone })}
      </p>
      {error ? (
        <Alert
          type="error"
          showIcon
          title={formatMessage({ id: 'bookings.loadError' })}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'bookings.retry' })}
            </Button>
          }
        />
      ) : (
        <ProTable<Booking>
          search={false}
          options={false}
          rowKey={(booking) => `${booking.lesson_type}:${booking.id}`}
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText:
              data && page > 1 && !data.items.length ? (
                <Button type="link" onClick={() => applyFilters(filters)}>
                  {formatMessage({ id: 'bookings.firstPage' })}
                </Button>
              ) : (
                formatMessage({ id: 'bookings.empty' })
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
                    formatMessage({ id: 'bookings.total' }, { total }),
                  onChange: (nextPage, nextSize) =>
                    setParams(
                      bookingLocation(
                        filters,
                        nextSize === pageSize ? nextPage : 1,
                        nextSize,
                      ),
                    ),
                }
              : false
          }
        />
      )}
    </PageContainer>
  );
}
