import { useIntl } from '@umijs/max';
import { Tag } from 'antd';
import type { ApplicationStatus } from '@/types/tutor-applications';

const colors = {
  pending: 'gold',
  approved: 'green',
  rejected: 'red',
  withdrawn: 'default',
};

export default function ApplicationStatusTag({
  status,
}: {
  status: ApplicationStatus;
}) {
  const { formatMessage } = useIntl();
  return (
    <Tag color={colors[status]}>
      {formatMessage({ id: `applications.${status}` })}
    </Tag>
  );
}
