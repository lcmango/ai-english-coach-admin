import { UserOutlined } from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Avatar, Tag } from 'antd';
import type { TutorSummary } from '@/types/tutors';

export function TutorIdentity({ tutor }: { tutor: TutorSummary }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Avatar
        src={tutor.avatar_url || undefined}
        alt=""
        icon={<UserOutlined />}
      />
      {tutor.name}
    </span>
  );
}

export function TutorPublication({ published }: { published: boolean }) {
  const { formatMessage } = useIntl();
  return (
    <Tag color={published ? 'success' : 'default'}>
      {formatMessage({
        id: published ? 'tutors.published' : 'tutors.unpublished',
      })}
    </Tag>
  );
}
