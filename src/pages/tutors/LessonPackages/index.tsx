import { useMutation, useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, Button, Drawer, Table, Tag } from 'antd';
import { useState } from 'react';
import { listLessonPackages, saveLessonPackage } from '@/services/tutors';
import type {
  LessonPackage,
  LessonPackageInput,
  TutorSummary,
} from '@/types/tutors';
import { yuan } from '../pricing';
import PackageModal, { type PackageAction } from './PackageModal';

export default function LessonPackages({
  tutor,
  onClose,
}: {
  tutor: TutorSummary;
  onClose: () => void;
}) {
  const { formatMessage } = useIntl();
  const label = (key: string) =>
    formatMessage({ id: `tutors.packages.${key}` });
  const [action, setAction] = useState<PackageAction>();
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['admin-lesson-packages', tutor.id],
    queryFn: ({ signal }) => listLessonPackages(tutor.id, signal),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const save = useMutation({
    mutationFn: ({ input, id }: { input: LessonPackageInput; id?: string }) =>
      saveLessonPackage(tutor.id, input, id),
    retry: false,
    onSuccess: async () => {
      setAction(undefined);
      await refetch();
    },
  });
  function cancel() {
    if (save.isPending) return;
    save.reset();
    setAction(undefined);
  }
  const busy = isFetching || save.isPending;
  return (
    <Drawer
      open
      size={900}
      title={`${tutor.name} · ${label('title')}`}
      onClose={() => {
        if (!save.isPending) onClose();
      }}
      extra={
        <Button
          type="primary"
          disabled={busy || !!error}
          onClick={() => setAction({ type: 'add' })}
        >
          {label('add')}
        </Button>
      }
    >
      {error ? (
        <Alert
          type="error"
          showIcon
          title={label('loadError')}
          action={
            <Button loading={isFetching} onClick={() => refetch()}>
              {formatMessage({ id: 'tutors.retry' })}
            </Button>
          }
        />
      ) : (
        <Table<LessonPackage>
          rowKey="id"
          loading={isFetching}
          dataSource={data}
          pagination={false}
          scroll={{ x: 800 }}
          columns={[
            {
              title: label('subject'),
              dataIndex: 'subject',
              width: 190,
              render: (name: string) => (
                <span className="break-all">{name}</span>
              ),
            },
            { title: label('quantity'), dataIndex: 'quantity', align: 'right' },
            {
              title: label('amount'),
              dataIndex: 'amount',
              align: 'right',
              render: yuan,
            },
            // Round only the displayed average. Updates always use the original total in fen.
            {
              title: label('average'),
              key: 'average',
              align: 'right',
              render: (_, item) =>
                yuan(Math.round(item.amount / item.quantity)),
            },
            {
              title: label('status'),
              dataIndex: 'is_active',
              render: (active: boolean) => (
                <Tag color={active ? 'green' : 'default'}>
                  {label(active ? 'active' : 'inactive')}
                </Tag>
              ),
            },
            {
              title: formatMessage({ id: 'tutors.actions' }),
              key: 'actions',
              render: (_, item) => (
                <div className="flex">
                  <Button
                    type="link"
                    size="small"
                    disabled={busy}
                    onClick={() => setAction({ type: 'edit', item })}
                  >
                    {label('edit')}
                  </Button>
                  <Button
                    type="link"
                    size="small"
                    disabled={busy}
                    onClick={() => setAction({ type: 'toggle', item })}
                  >
                    {label(item.is_active ? 'unpublish' : 'publish')}
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}
      {action && (
        <PackageModal
          action={action}
          saving={save.isPending}
          failed={save.isError}
          onCancel={cancel}
          onSave={(input) => {
            if (!save.isPending)
              save.mutate({
                input,
                id: action.type === 'add' ? undefined : action.item.id,
              });
          }}
        />
      )}
    </Drawer>
  );
}
