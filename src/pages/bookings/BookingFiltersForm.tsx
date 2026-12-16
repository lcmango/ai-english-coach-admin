import { useIntl } from '@umijs/max';
import { Button, DatePicker, Form, Input, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { bookingLessonTypes, bookingStatuses } from '@/types/bookings';
import { type BookingFilters, bookingIdPattern } from './query';

type FilterValues = Omit<BookingFilters, 'fromDate' | 'toDate'> & {
  startDays?: [Dayjs | null, Dayjs | null] | null;
};

export default function BookingFiltersForm({
  filters,
  onApply,
}: {
  filters: BookingFilters;
  onApply: (filters: BookingFilters) => void;
}) {
  const { formatMessage } = useIntl();
  const [form] = Form.useForm<FilterValues>();
  const { fromDate, toDate, ...fields } = filters;
  const dateFormat = 'YYYY-MM-DD';
  const initialValues: FilterValues = {
    ...fields,
    startDays:
      fromDate || toDate
        ? [fromDate ? dayjs(fromDate) : null, toDate ? dayjs(toDate) : null]
        : null,
  };
  const validateId = (_: unknown, value?: string) => {
    const id = value?.trim();
    return !id || bookingIdPattern.test(id)
      ? Promise.resolve()
      : Promise.reject(new Error(formatMessage({ id: 'bookings.invalidId' })));
  };

  return (
    <Form
      form={form}
      layout="vertical"
      className="mb-4 grid gap-x-4 sm:grid-cols-2 xl:grid-cols-3"
      initialValues={initialValues}
      onFinish={({ startDays, studentId, tutorId, ...values }) =>
        onApply({
          ...values,
          fromDate: startDays?.[0]?.format(dateFormat),
          toDate: startDays?.[1]?.format(dateFormat),
          studentId: studentId?.trim() || undefined,
          tutorId: tutorId?.trim() || undefined,
        })
      }
    >
      <Form.Item
        name="startDays"
        label={formatMessage({ id: 'bookings.dateRange' })}
      >
        <DatePicker.RangePicker
          allowEmpty={[true, true]}
          className="w-full"
          format={dateFormat}
          placeholder={[
            formatMessage({ id: 'bookings.fromDate' }),
            formatMessage({ id: 'bookings.toDate' }),
          ]}
        />
      </Form.Item>
      <Form.Item
        name="lessonType"
        label={formatMessage({ id: 'bookings.lessonType' })}
      >
        <Select
          allowClear
          placeholder={formatMessage({ id: 'bookings.all' })}
          options={bookingLessonTypes.map((value) => ({
            value,
            label: formatMessage({ id: `bookings.lessonType.${value}` }),
          }))}
        />
      </Form.Item>
      <Form.Item name="status" label={formatMessage({ id: 'bookings.status' })}>
        <Select
          allowClear
          placeholder={formatMessage({ id: 'bookings.all' })}
          options={bookingStatuses.map((value) => ({
            value,
            label: formatMessage({ id: `bookings.status.${value}` }),
          }))}
        />
      </Form.Item>
      <Form.Item
        name="studentId"
        label={formatMessage({ id: 'bookings.studentId' })}
        rules={[{ validator: validateId }]}
      >
        <Input allowClear />
      </Form.Item>
      <Form.Item
        name="tutorId"
        label={formatMessage({ id: 'bookings.tutorId' })}
        rules={[{ validator: validateId }]}
      >
        <Input allowClear />
      </Form.Item>
      <div className="mb-6 flex flex-wrap items-end gap-2">
        <Button type="primary" htmlType="submit">
          {formatMessage({ id: 'bookings.search' })}
        </Button>
        <Button
          htmlType="button"
          onClick={() => {
            form.setFieldsValue({
              startDays: null,
              lessonType: undefined,
              status: undefined,
              studentId: '',
              tutorId: '',
            });
            onApply({});
          }}
        >
          {formatMessage({ id: 'bookings.reset' })}
        </Button>
      </div>
    </Form>
  );
}
