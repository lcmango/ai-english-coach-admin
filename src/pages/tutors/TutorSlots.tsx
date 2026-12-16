import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import type { TableColumnsType } from 'antd';
import { Alert, Button, DatePicker, Form, Table, Tag } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import { useScheduleTime } from '@/hooks/useScheduleTime';
import { listTutorSlots } from '@/services/tutors';
import type { TutorSlot, TutorSlotStatus } from '@/types/tutors';
import { localDayBounds } from '@/utils/calendar-range';

type SlotDateRange = [Dayjs | null, Dayjs | null];
type SlotFilterValues = { dates?: SlotDateRange | null };

const statusColors: Record<TutorSlotStatus, string> = {
  started: 'default',
  occupied: 'warning',
  closed: 'default',
  unpublished: 'default',
  outside_booking_window: 'default',
  available: 'success',
};

const dateFormat = 'YYYY-MM-DD';

export default function TutorSlots({ tutorId }: { tutorId: string }) {
  const { formatMessage } = useIntl();
  const { formatScheduleTime, timeZone } = useScheduleTime();
  const [form] = Form.useForm<SlotFilterValues>();
  // The API sorts dates ascending. Start with today so old records do not fill the first page.
  const [fromToday] = useState<SlotDateRange>(() => [
    dayjs().startOf('day'),
    null,
  ]);
  const [dates, setDates] = useState<SlotDateRange | null>(fromToday);
  const [{ page, pageSize }, setPagination] = useState({
    page: 1,
    pageSize: 20,
  });
  const { from, nextDay } = localDayBounds(
    dates?.[0]?.format(dateFormat),
    dates?.[1]?.format(dateFormat),
  );
  const query = { page, pageSize, startsFrom: from, endsBefore: nextDay };
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['admin-tutor-slots', tutorId, query],
    queryFn: ({ signal }) => listTutorSlots(tutorId, query, signal),
    retry: false,
    gcTime: 0,
  });

  function applyDates(next: SlotDateRange | null) {
    setDates(next);
    setPagination({ page: 1, pageSize });
  }

  const columns: TableColumnsType<TutorSlot> = [
    {
      title: formatMessage({ id: 'bookings.lessonType' }),
      dataIndex: 'lesson_type',
      render: (value: TutorSlot['lesson_type']) =>
        formatMessage({ id: `bookings.lessonType.${value}` }),
    },
    {
      title: formatMessage({ id: 'bookings.startsAt' }),
      dataIndex: 'starts_at',
      render: formatScheduleTime,
    },
    {
      title: formatMessage({ id: 'bookings.endsAt' }),
      dataIndex: 'ends_at',
      render: formatScheduleTime,
    },
    {
      title: formatMessage({ id: 'tutors.slots.status' }),
      dataIndex: 'status',
      render: (status: TutorSlotStatus) => (
        <Tag color={statusColors[status]}>
          {formatMessage({ id: `tutors.slots.status.${status}` })}
        </Tag>
      ),
    },
  ];

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-lg font-semibold">
        {formatMessage({ id: 'tutors.slots.title' })}
      </h2>
      <Form
        form={form}
        layout="vertical"
        className="flex flex-wrap items-end gap-x-3"
        initialValues={{ dates: fromToday }}
        onFinish={({ dates: next }) => applyDates(next ?? null)}
      >
        <Form.Item
          name="dates"
          label={formatMessage({ id: 'tutors.slots.dateRange' })}
        >
          <DatePicker.RangePicker
            allowEmpty={[true, true]}
            format={dateFormat}
            placeholder={[
              formatMessage({ id: 'bookings.fromDate' }),
              formatMessage({ id: 'bookings.toDate' }),
            ]}
          />
        </Form.Item>
        <div className="mb-6 flex gap-2">
          <Button type="primary" htmlType="submit">
            {formatMessage({ id: 'tutors.search' })}
          </Button>
          <Button
            htmlType="button"
            onClick={() => {
              form.setFieldValue('dates', null);
              applyDates(null);
            }}
          >
            {formatMessage({ id: 'tutors.slots.clearDates' })}
          </Button>
        </div>
      </Form>
      <p className="mb-3 text-sm text-neutral-500">
        {formatMessage({ id: 'tutors.slots.timeZone' }, { timeZone })}
      </p>
      {error ? (
        <Alert
          type="error"
          showIcon
          title={formatMessage({ id: 'tutors.slots.loadError' })}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'tutors.retry' })}
            </Button>
          }
        />
      ) : (
        <Table<TutorSlot>
          columns={columns}
          // The API can derive a regular lesson and a trial from the same schedule cell.
          rowKey={(slot) => `${slot.lesson_type}:${slot.id}`}
          dataSource={data?.items ?? []}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText:
              data && page > 1 && !data.items.length ? (
                <Button
                  type="link"
                  onClick={() => setPagination({ page: 1, pageSize })}
                >
                  {formatMessage({ id: 'tutors.firstPage' })}
                </Button>
              ) : (
                formatMessage({ id: 'tutors.slots.empty' })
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
                    formatMessage({ id: 'tutors.slots.total' }, { total }),
                  onChange: (nextPage, nextSize) =>
                    setPagination({
                      page: nextSize === pageSize ? nextPage : 1,
                      pageSize: nextSize,
                    }),
                }
              : false
          }
        />
      )}
    </section>
  );
}
