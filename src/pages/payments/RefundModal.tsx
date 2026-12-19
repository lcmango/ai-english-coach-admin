import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, Descriptions, Input, Modal } from 'antd';
import { useState } from 'react';
import { AdminRequestError } from '@/services/admin-request';
import { refundPayment } from '@/services/payments';
import type { AdminPayment } from '@/types/payments';

import { refundResult } from './refundResult';

/** 退款确认与结果共用弹窗。提交后只允许关闭，防止误点再次发起退款。 */
export default function RefundModal({
  order,
  onClose,
}: {
  order: AdminPayment;
  onClose: () => void;
}) {
  const { formatMessage } = useIntl();
  const label = (key: string) => formatMessage({ id: `payments.${key}` });
  const [reason, setReason] = useState('');
  const tooLong = [...reason.trim()].length > 26;
  const client = useQueryClient();
  const refund = useMutation({
    mutationFn: () => refundPayment(order.out_trade_no, reason),
    // 请求超时也可能已收回课时。禁止自动重试，所有结果均重新查单。
    retry: false,
    // 离线时立即报告请求失败，避免网络恢复后执行过期的退款操作。
    networkMode: 'always',
    onSettled: () => client.invalidateQueries({ queryKey: ['admin-payments'] }),
  });
  const finished = refund.isSuccess || refund.isError;
  const status =
    refund.error instanceof AdminRequestError ? refund.error.status : undefined;
  const result = refundResult(refund.data?.status, status);
  const amount = (order.amount / 100).toFixed(2);
  function close() {
    if (!refund.isPending) onClose();
  }
  return (
    <Modal
      open
      title={label('confirm')}
      onCancel={close}
      confirmLoading={refund.isPending}
      cancelButtonProps={{ disabled: refund.isPending, hidden: finished }}
      okButtonProps={{ danger: !finished, disabled: !finished && tooLong }}
      okText={label(finished ? 'done' : 'confirm')}
      onOk={() => {
        if (finished) close();
        else if (!refund.isPending && !tooLong) refund.mutate();
      }}
    >
      <Descriptions
        size="small"
        column={1}
        items={[
          { key: 'order', label: label('order'), children: order.out_trade_no },
          { key: 'user', label: label('user'), children: order.user_id },
          { key: 'subject', label: label('subject'), children: order.subject },
          {
            key: 'amount',
            label: label('amount'),
            children: amount,
          },
        ]}
      />
      {finished ? (
        <Alert
          showIcon
          type={
            result === 'success'
              ? 'success'
              : result === 'processing'
                ? 'warning'
                : 'error'
          }
          title={label(result)}
        />
      ) : (
        <>
          <Alert
            type="warning"
            showIcon
            title={formatMessage({ id: 'payments.warning' }, { amount })}
          />
          <label className="mt-4 block" htmlFor="refund-reason">
            {label('reason')}
          </label>
          <Input
            id="refund-reason"
            value={reason}
            disabled={refund.isPending}
            placeholder={label('optional')}
            status={tooLong ? 'error' : undefined}
            onChange={(event) => setReason(event.target.value)}
          />
          {tooLong && <div role="alert">{label('tooLong')}</div>}
        </>
      )}
    </Modal>
  );
}
