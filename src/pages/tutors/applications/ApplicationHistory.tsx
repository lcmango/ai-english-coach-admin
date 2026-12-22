import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, Button, Drawer, Pagination } from 'antd';
import { useState } from 'react';
import {
  getApplication,
  listApplications,
} from '@/services/tutor-applications';
import ApplicationProfile from './ApplicationProfile';

const pageSize = 10;

type Props = { userId: string; currentId: string };

export default function ApplicationHistory({ userId, currentId }: Props) {
  const { formatMessage, locale } = useIntl();
  const t = (key: string) => formatMessage({ id: `applications.${key}` });
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [snapshot, setSnapshot] = useState<string>();
  // 申请人账号跨多次提交保持不变，申请 ID 仅用于定位单次快照。
  const history = useQuery({
    queryKey: ['admin-tutor-history', userId, page],
    queryFn: ({ signal }) =>
      listApplications('all', page, pageSize, signal, userId),
    enabled: open,
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  // 只读展示快照，不切换外层抽屉绑定的审核对象。
  const detail = useQuery({
    queryKey: ['admin-tutor-application', snapshot],
    queryFn: ({ signal }) => getApplication(snapshot as string, signal),
    enabled: !!snapshot,
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const active = snapshot ? detail : history;
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('submissions')}</Button>
      <Drawer
        open={open}
        size="min(900px, 100vw)"
        title={snapshot ? t('details') : t('submissions')}
        loading={active.isLoading}
        extra={
          snapshot && (
            <Button onClick={() => setSnapshot(undefined)}>
              {t('backToHistory')}
            </Button>
          )
        }
        onClose={() => {
          setOpen(false);
          setSnapshot(undefined);
          setPage(1);
        }}
      >
        {active.error ? (
          <Alert
            type="error"
            title={t('loadError')}
            action={
              <Button onClick={() => active.refetch()}>
                {formatMessage({ id: 'tutors.retry' })}
              </Button>
            }
          />
        ) : snapshot ? (
          detail.data && <ApplicationProfile data={detail.data} />
        ) : (
          history.data && (
            <div className="grid gap-4">
              {formatMessage(
                { id: 'applications.total' },
                { total: history.data.total },
              )}
              {history.data.items.map((item) => (
                <article
                  key={item.id}
                  className="grid gap-2 rounded-lg border border-solid border-gray-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>
                      {item.name} · {t(item.status)}
                    </strong>
                    {item.id === currentId ? (
                      t('current')
                    ) : (
                      <Button onClick={() => setSnapshot(item.id)}>
                        {formatMessage({ id: 'tutors.view' })}
                      </Button>
                    )}
                  </div>
                  <div>
                    {t('submitted_at')} ·{' '}
                    {new Date(item.submitted_at).toLocaleString(locale)}
                  </div>
                  {item.reviewed_at && (
                    <div>
                      {t('reviewed_at')} ·{' '}
                      {new Date(item.reviewed_at).toLocaleString(locale)}
                    </div>
                  )}
                  {item.rejection_reason && (
                    <div className="whitespace-pre-wrap break-all">
                      {t('reason')} · {item.rejection_reason}
                    </div>
                  )}
                </article>
              ))}
              <Pagination
                current={page}
                pageSize={pageSize}
                total={history.data.total}
                onChange={setPage}
                hideOnSinglePage
                showSizeChanger={false}
              />
            </div>
          )
        )}
      </Drawer>
    </>
  );
}
