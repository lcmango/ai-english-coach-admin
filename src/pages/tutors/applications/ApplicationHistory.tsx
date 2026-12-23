import { ArrowLeftOutlined, RightOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, Button, Pagination, Spin } from 'antd';
import { useState } from 'react';
import {
  getApplication,
  listApplications,
} from '@/services/tutor-applications';
import ApplicationProfile from './ApplicationProfile';
import ApplicationStatusTag from './ApplicationStatusTag';

const pageSize = 10;

type Props = { userId: string; currentId: string; onCurrent: () => void };

export default function ApplicationHistory({
  userId,
  currentId,
  onCurrent,
}: Props) {
  const { formatMessage, locale } = useIntl();
  const t = (key: string) => formatMessage({ id: `applications.${key}` });
  const [page, setPage] = useState(1);
  const [snapshot, setSnapshot] = useState<string>();
  // 申请人账号跨多次提交保持不变，申请 ID 仅用于定位单次快照。
  const history = useQuery({
    queryKey: ['admin-tutor-history', userId, page],
    queryFn: ({ signal }) =>
      listApplications('all', page, pageSize, signal, userId),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  // 只读展示快照，不切换详情页签绑定的审核对象。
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
    <div key={snapshot ?? page} className="h-full overflow-y-auto p-6">
      {snapshot && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => setSnapshot(undefined)}
          >
            {t('backToHistory')}
          </Button>
          <span className="text-sm text-neutral-500">{t('snapshot')}</span>
        </div>
      )}
      {active.error ? (
        <Alert
          type="error"
          showIcon
          title={t('loadError')}
          action={
            <Button onClick={() => active.refetch()}>
              {formatMessage({ id: 'tutors.retry' })}
            </Button>
          }
        />
      ) : active.isLoading ? (
        <div className="flex justify-center py-16">
          <Spin />
        </div>
      ) : snapshot ? (
        detail.data && <ApplicationProfile data={detail.data} />
      ) : (
        history.data && (
          <>
            <div className="mb-5 text-sm text-neutral-500">
              {formatMessage(
                { id: 'applications.total' },
                { total: history.data.total },
              )}
            </div>
            <ol className="m-0 list-none p-0">
              {history.data.items.map((item) => {
                const current = item.id === currentId;
                const event =
                  item.status === 'withdrawn' ? 'withdrawn_at' : 'reviewed_at';
                const time = item[event];
                return (
                  <li
                    key={item.id}
                    className="group relative pb-4 pl-7 last:pb-0"
                  >
                    <span
                      aria-hidden
                      className="absolute top-7 bottom-[-28px] left-[5px] w-px bg-neutral-200 group-last:hidden"
                    />
                    <span
                      aria-hidden
                      className={`absolute top-6 left-0 size-[11px] rounded-full border-2 border-solid ${current ? 'border-amber-500 bg-amber-400' : 'border-neutral-300 bg-white'}`}
                    />
                    <article
                      className={`rounded-xl border border-solid px-5 py-4 ${current ? 'border-amber-200 bg-amber-50/60' : 'border-neutral-200'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="[overflow-wrap:anywhere]">
                            {item.name}
                          </strong>
                          <ApplicationStatusTag status={item.status} />
                          {current && (
                            <span className="text-xs font-medium text-amber-800">
                              {t('current')}
                            </span>
                          )}
                        </div>
                        <Button
                          type="link"
                          icon={<RightOutlined />}
                          iconPlacement="end"
                          onClick={() =>
                            current ? onCurrent() : setSnapshot(item.id)
                          }
                        >
                          {formatMessage({ id: 'tutors.view' })}
                        </Button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums text-neutral-500">
                        <span>
                          {t('submitted_at')} ·{' '}
                          {new Date(item.submitted_at).toLocaleString(locale)}
                        </span>
                        {time && (
                          <span>
                            {t(event)} · {new Date(time).toLocaleString(locale)}
                          </span>
                        )}
                      </div>
                      {item.rejection_reason && (
                        <div className="mt-3 border-t border-solid border-neutral-200 pt-3 whitespace-pre-wrap [overflow-wrap:anywhere]">
                          <span className="mr-2 text-neutral-500">
                            {t('reason')}
                          </span>
                          {item.rejection_reason}
                        </div>
                      )}
                    </article>
                  </li>
                );
              })}
            </ol>
            <Pagination
              className="mt-5"
              align="end"
              current={page}
              pageSize={pageSize}
              total={history.data.total}
              onChange={setPage}
              hideOnSinglePage
              showSizeChanger={false}
            />
          </>
        )
      )}
    </div>
  );
}
