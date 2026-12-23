import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useIntl, useModel } from '@umijs/max';
import { Alert, Button, Drawer, Input, Modal, Tabs } from 'antd';
import { useState } from 'react';
import { AdminRequestError } from '@/services/admin-request';
import {
  getApplication,
  reviewApplication,
} from '@/services/tutor-applications';
import type { Review } from '@/types/tutor-applications';
import ApplicationHistory from './ApplicationHistory';
import ApplicationProfile from './ApplicationProfile';

type Props = {
  id: string;
  onClose: () => void;
  onReviewed: (result: Review['decision'] | 'conflict') => void;
};

export default function ApplicationDrawer({ id, onClose, onReviewed }: Props) {
  const { formatMessage } = useIntl();
  const t = (key: string) => formatMessage({ id: `applications.${key}` });
  const { initialState } = useModel('@@initialState');
  const [tab, setTab] = useState('details');
  const [decision, setDecision] = useState<Review['decision']>();
  const [conflict, setConflict] = useState(false);
  const [reason, setReason] = useState('');
  // 私有附件使用临时签名链接，关闭后释放详情，重新打开时获取新链接。
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-tutor-application', id],
    queryFn: ({ signal }) => getApplication(id, signal),
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const review = useMutation({
    mutationFn: (body: Review) => reviewApplication(id, body),
    onSuccess: (_, body) => onReviewed(body.decision),
    onError: (err) => {
      // 撤回和审核可能同时发生。只刷新原申请，避免把决定提交到重提的新记录。
      if (err instanceof AdminRequestError && err.status === 409) {
        setDecision(undefined);
        setConflict(true);
        void refetch();
        onReviewed('conflict');
      }
    },
  });
  const rejecting = decision === 'rejected';
  const self = data?.user_id === initialState?.currentUser?.id;
  const invalid = rejecting && !reason.trim();
  return (
    <Drawer
      open
      size="min(960px, 100vw)"
      loading={isLoading}
      title={t('details')}
      styles={{ body: { padding: 0 } }}
      onClose={() => {
        if (!review.isPending) onClose();
      }}
      footer={
        tab !== 'details' || error ? null : data?.status === 'pending' &&
          !conflict ? (
          self ? (
            <Alert type="warning" title={t('self')} />
          ) : (
            <div className="flex justify-end gap-3">
              <Button danger onClick={() => setDecision('rejected')}>
                {t('reject')}
              </Button>
              <Button type="primary" onClick={() => setDecision('approved')}>
                {t('approve')}
              </Button>
            </div>
          )
        ) : data?.tutor_id ? (
          <Link to={`/tutors/${data.tutor_id}`}>
            {formatMessage({ id: 'tutors.details' })}
          </Link>
        ) : null
      }
    >
      {error && (
        <div className="p-6">
          <Alert
            type="error"
            title={t('loadError')}
            action={
              <Button onClick={() => refetch()}>
                {formatMessage({ id: 'tutors.retry' })}
              </Button>
            }
          />
        </div>
      )}
      {!error && data && (
        <Tabs
          activeKey={tab}
          onChange={setTab}
          style={{ height: '100%' }}
          styles={{
            header: { paddingInline: 24, margin: 0 },
            body: { height: '100%' },
            content: { height: '100%', overflowY: 'auto' },
          }}
          items={[
            {
              key: 'details',
              label: (
                <span
                  className={
                    tab === 'details'
                      ? 'font-semibold text-[#827000]'
                      : 'text-neutral-600'
                  }
                >
                  {t('overview')}
                </span>
              ),
              children: tab === 'details' && (
                <div className="p-6">
                  {conflict && (
                    <Alert
                      className="mb-4"
                      showIcon
                      type="warning"
                      title={t('conflict')}
                    />
                  )}
                  <ApplicationProfile data={data} />
                </div>
              ),
            },
            {
              key: 'history',
              label: (
                <span
                  className={
                    tab === 'history'
                      ? 'font-semibold text-[#827000]'
                      : 'text-neutral-600'
                  }
                >
                  {t('submissions')}
                </span>
              ),
              children: tab === 'history' && (
                <ApplicationHistory
                  userId={data.user_id}
                  currentId={id}
                  onCurrent={() => setTab('details')}
                />
              ),
            },
          ]}
        />
      )}
      <Modal
        open={!!decision}
        title={formatMessage(
          {
            id: rejecting
              ? 'applications.confirmReject'
              : 'applications.confirmApprove',
          },
          { name: data?.profile.name },
        )}
        okText={t(rejecting ? 'reject' : 'approve')}
        cancelText={t('cancel')}
        okButtonProps={{ danger: rejecting, disabled: invalid }}
        confirmLoading={review.isPending}
        onCancel={() => {
          if (!review.isPending) {
            setDecision(undefined);
            setReason('');
            review.reset();
          }
        }}
        onOk={() => {
          if (
            !decision ||
            invalid ||
            review.isPending ||
            self ||
            data?.status !== 'pending'
          )
            return;
          review.mutate(
            decision === 'approved'
              ? { decision }
              : { decision, rejection_reason: reason.trim() },
          );
        }}
      >
        {rejecting ? (
          <div className="grid gap-2 pb-6">
            <label htmlFor="rejection">{t('reasonHint')}</label>
            <Input.TextArea
              id="rejection"
              rows={4}
              value={reason}
              disabled={review.isPending}
              maxLength={500}
              showCount
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        ) : (
          t('approveHint')
        )}
        {review.isError && (
          <Alert
            type="error"
            title={t(
              review.error instanceof AdminRequestError &&
                review.error.status === 403
                ? 'forbidden'
                : 'saveError',
            )}
          />
        )}
      </Modal>
    </Drawer>
  );
}
