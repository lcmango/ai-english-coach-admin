import { LoadingOutlined, UserOutlined } from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Avatar, Tag } from 'antd';
import { useState } from 'react';
import type { TutorSummary } from '@/types/tutors';

function TutorAvatar({ src }: { src: TutorSummary['avatar_url'] }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading',
  );
  if (!src || status === 'error') {
    return <Avatar icon={<UserOutlined />} />;
  }
  return (
    <span
      className="relative inline-flex"
      onLoadCapture={() => setStatus('loaded')}
      onErrorCapture={() => setStatus('error')}
    >
      <Avatar src={src} alt="" />
      {status === 'loading' && (
        <LoadingOutlined className="absolute inset-0 justify-center text-white" />
      )}
    </span>
  );
}

export function TutorIdentity({ tutor }: { tutor: TutorSummary }) {
  return (
    <span className="inline-flex items-center gap-3">
      <TutorAvatar key={tutor.avatar_url} src={tutor.avatar_url} />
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
