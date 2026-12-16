import { useIntl } from '@umijs/max';
import { Tag } from 'antd';
import type { BookingStatus } from '@/types/bookings';

const statusColors: Record<BookingStatus, string> = {
  confirmed: 'processing',
  cancelled: 'default',
  completed: 'success',
  student_no_show: 'warning',
};

export default function BookingStatusTag({
  status,
}: {
  status: BookingStatus;
}) {
  const { formatMessage } = useIntl();

  return (
    <Tag color={statusColors[status]}>
      {formatMessage({ id: `bookings.status.${status}` })}
    </Tag>
  );
}
