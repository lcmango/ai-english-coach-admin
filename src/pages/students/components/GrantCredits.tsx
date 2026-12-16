import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, App, Button, Form, Input, Modal, Radio, Spin } from 'antd';
import { useRef, useState } from 'react';
import { AdminRequestError } from '@/services/admin-request';
import { getStudent, grantLessonCredits } from '@/services/students';
import type {
  LessonCreditGrant,
  StudentDetail,
  StudentSummary,
} from '@/types/students';
import { creditEventsKey } from './CreditEvents';

type GrantAttempt = {
  key: string;
  payload: LessonCreditGrant;
};

type GrantCreditsProps = {
  adminId: string;
  student: StudentSummary;
  onClose: () => void;
};

function readAttempt(storageKey: string): GrantAttempt | undefined {
  const saved = sessionStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : undefined;
}

function rejectedGrant(error: unknown) {
  return (
    error instanceof AdminRequestError &&
    error.status >= 400 &&
    error.status < 500 &&
    ![401, 408, 429].includes(error.status)
  );
}

export default function GrantCredits({
  adminId,
  student,
  onClose,
}: GrantCreditsProps) {
  const { formatMessage, formatNumber } = useIntl();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<LessonCreditGrant>();
  const quantity = Form.useWatch('quantity', form);
  const studentId = student.id;
  const storageKey = `popcorn:credit-grant:${adminId}:${studentId}`;
  const [draft] = useState(() => {
    try {
      return { attempt: readAttempt(storageKey), blocked: false };
    } catch {
      return { attempt: undefined, blocked: true };
    }
  });
  const [attempt, setAttempt] = useState(draft.attempt);
  const [submitting, setSubmitting] = useState(false);
  const [errorId, setErrorId] = useState<string>();
  const inFlight = useRef(false);

  // Fetch only the selected student's balance, and always recheck it on opening.
  // The preview has its own cache key so a detail-page response cannot satisfy this check.
  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ['admin-credit-grant-preview', studentId],
    queryFn: ({ signal }) => getStudent(studentId, signal),
    retry: false,
    gcTime: 0,
    refetchOnMount: 'always',
  });
  const currentStudent = data ?? student;
  const studentName =
    currentStudent.display_name?.trim() || currentStudent.username || studentId;
  const username = currentStudent.username;
  const balance = data?.lesson_credits;
  const ready = !!balance && !isFetching && !error && !draft.blocked;

  async function submit(values: LessonCreditGrant) {
    // React updates modal loading asynchronously, so guard duplicate clicks synchronously.
    if (!ready || inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setErrorId(undefined);

    let current: GrantAttempt | undefined;
    const wasRetry = !!attempt;
    try {
      // Persist the normalized payload and UUID before POST. A lost response or reload
      // must replay exactly this operation, never create a second grant.
      current = attempt ?? {
        key: crypto.randomUUID(),
        payload: { quantity: values.quantity, reason: values.reason.trim() },
      };
      sessionStorage.setItem(storageKey, JSON.stringify(current));
      setAttempt(current);
    } catch {
      setErrorId('students.grant.storageError');
      setSubmitting(false);
      inFlight.current = false;
      return;
    }

    try {
      const result = await grantLessonCredits(
        studentId,
        current.payload,
        current.key,
      );
      sessionStorage.removeItem(storageKey);
      setAttempt(undefined);
      // Cancel any older detail fetch before applying the balance returned by POST.
      const studentKey = ['admin-student', studentId] as const;
      await queryClient.cancelQueries({ queryKey: studentKey, exact: true });
      queryClient.setQueryData<StudentDetail>(
        studentKey,
        (previous) =>
          previous && { ...previous, lesson_credits: result.lesson_credits },
      );
      // A new first row shifts offsets across all ledger pages.
      void queryClient.invalidateQueries({
        queryKey: creditEventsKey(studentId),
      });
      message.success(
        formatMessage(
          { id: 'students.grant.success' },
          { student: studentName, count: result.lesson_credits.available },
        ),
      );
      onClose();
    } catch (error) {
      // Only an initial, definitive rejection can release the key. A failed retry
      // may follow a request that already committed, so keep that key and payload.
      if (!wasRetry && rejectedGrant(error)) {
        sessionStorage.removeItem(storageKey);
        setAttempt(undefined);
      }
      setErrorId(
        error instanceof AdminRequestError && error.status === 409
          ? 'students.grant.conflict'
          : rejectedGrant(error)
            ? 'students.grant.rejected'
            : 'students.grant.uncertain',
      );
    } finally {
      setSubmitting(false);
      inFlight.current = false;
    }
  }

  return (
    <Modal
      open
      title={formatMessage(
        { id: 'students.grant.titleFor' },
        { name: studentName },
      )}
      okText={formatMessage({
        id: attempt ? 'students.grant.retry' : 'students.grant.confirm',
      })}
      cancelText={formatMessage({ id: 'students.grant.close' })}
      confirmLoading={submitting}
      closable={!submitting}
      keyboard={!submitting}
      mask={{ closable: !submitting }}
      cancelButtonProps={{ disabled: submitting }}
      okButtonProps={{ disabled: !ready }}
      onCancel={onClose}
      onOk={() => form.submit()}
    >
      {username && username !== studentName && (
        <p className="mb-4 text-sm">
          {formatMessage({ id: 'students.grant.account' }, { username })}
        </p>
      )}
      {error ? (
        <Alert
          className="mb-4"
          type="error"
          showIcon
          title={formatMessage({ id: 'students.grant.balanceError' })}
          action={
            <Button onClick={() => refetch()}>
              {formatMessage({ id: 'students.retry' })}
            </Button>
          }
        />
      ) : isFetching || !balance ? (
        <div className="my-4" role="status">
          <Spin size="small" />{' '}
          {formatMessage({ id: 'students.grant.loadingBalance' })}
        </div>
      ) : (
        <dl className="mb-5 grid grid-cols-3 gap-2 rounded-xl border border-solid border-[#dedbd3] p-3">
          {(['available', 'frozen', 'consumed'] as const).map((category) => (
            <div
              key={category}
              className={
                category === 'available'
                  ? 'rounded-lg bg-[#f6df92] p-2 text-[#2c2618]'
                  : 'p-2'
              }
            >
              <dt className="text-xs">
                {formatMessage({ id: `students.credits.${category}` })}
              </dt>
              <dd className="m-0 text-lg font-semibold">
                {formatMessage(
                  { id: 'students.creditCount' },
                  { count: balance[category] },
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {draft.blocked && (
        <Alert
          className="mb-4"
          type="error"
          showIcon
          title={formatMessage({ id: 'students.grant.storageError' })}
        />
      )}
      {errorId || (attempt && !submitting) ? (
        <Alert
          className="mb-4"
          type={errorId ? 'error' : 'warning'}
          showIcon
          title={formatMessage({ id: errorId ?? 'students.grant.pending' })}
        />
      ) : null}
      <Form
        form={form}
        layout="vertical"
        onFinish={submit}
        initialValues={draft.attempt?.payload}
      >
        <Form.Item
          name="quantity"
          label={formatMessage({ id: 'students.grant.quantity' })}
          rules={[
            {
              required: true,
              message: formatMessage({
                id: 'students.grant.quantityRequired',
              }),
            },
          ]}
        >
          <Radio.Group
            disabled={!ready || !!attempt || submitting}
            options={([1, 4] as const).map((quantity) => ({
              value: quantity,
              label: formatMessage(
                { id: 'students.creditCount' },
                { count: quantity },
              ),
            }))}
          />
        </Form.Item>
        <Form.Item
          name="reason"
          label={formatMessage({ id: 'students.creditEvents.reason' })}
          rules={[
            {
              required: true,
              validator: (_, value: string | undefined) => {
                const count = [...(value ?? '').trim()].length;
                return count >= 1 && count <= 500
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error(
                        formatMessage({
                          id: 'students.grant.reasonRequired',
                        }),
                      ),
                    );
              },
            },
          ]}
        >
          <Input.TextArea
            rows={3}
            disabled={!ready || !!attempt || submitting}
            count={{
              strategy: (value) => [...value.trim()].length,
              show: ({ count }) =>
                formatMessage(
                  { id: 'students.grant.reasonCount' },
                  { count: formatNumber(count) },
                ),
            }}
          />
        </Form.Item>
      </Form>
      {ready && balance && quantity && !attempt && (
        <p className="mb-0 text-sm">
          {formatMessage(
            { id: 'students.grant.projected' },
            { count: balance.available + quantity },
          )}
        </p>
      )}
    </Modal>
  );
}
