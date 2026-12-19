import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { Alert, Form, Input, Modal, Switch } from 'antd';
import { useState } from 'react';
import { updateTutorPricing } from '@/services/tutors';
import type { TutorPricing, TutorSummary } from '@/types/tutors';
import { parseUnitAmount, yuan } from './pricing';

/** 从老师列表回显原价，不使用课时包均价推算，避免将优惠价写回原价。 */
export default function TutorPricingModal({
  tutor,
  onClose,
}: {
  tutor: TutorSummary;
  onClose: () => void;
}) {
  const { formatMessage } = useIntl();
  const label = (key: string) => formatMessage({ id: `tutors.pricing.${key}` });
  const [price, setPrice] = useState(
    tutor.unit_amount == null ? '' : yuan(tutor.unit_amount),
  );
  const [enabled, setEnabled] = useState(tutor.purchase_enabled);
  const amount = parseUnitAmount(price, enabled);
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (pricing: TutorPricing) =>
      updateTutorPricing(tutor.id, pricing),
    retry: false,
    networkMode: 'always',
    onSuccess: async (updated) => {
      // PUT 返回完整老师详情。列表可能带有不同搜索条件，按查询前缀统一刷新。
      client.setQueryData(['admin-tutor', tutor.id], updated);
      await client.invalidateQueries({ queryKey: ['admin-tutors'] });
      onClose();
    },
  });
  function submit() {
    if (amount === undefined || save.isPending) return;
    save.mutate({ unit_amount: amount, purchase_enabled: enabled });
  }
  return (
    <Modal
      open
      title={`${tutor.name} · ${label('title')}`}
      okText={label('save')}
      confirmLoading={save.isPending}
      okButtonProps={{ disabled: amount === undefined }}
      cancelButtonProps={{ disabled: save.isPending }}
      onCancel={() => {
        if (!save.isPending) onClose();
      }}
      onOk={submit}
    >
      <Form layout="vertical" disabled={save.isPending} onFinish={submit}>
        <Form.Item
          label={label('amount')}
          htmlFor="tutor-price"
          required={enabled}
          validateStatus={amount === undefined ? 'error' : undefined}
          help={
            amount === undefined
              ? formatMessage({ id: 'tutors.invalidAmount' })
              : undefined
          }
        >
          <Input
            id="tutor-price"
            prefix="¥"
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </Form.Item>
        <Form.Item
          label={label('enabled')}
          htmlFor="tutor-purchases"
          extra={label('hint')}
        >
          <Switch
            id="tutor-purchases"
            checked={enabled}
            onChange={setEnabled}
            checkedChildren={label('open')}
            unCheckedChildren={label('closed')}
          />
        </Form.Item>
        <Alert type="info" showIcon title={label('discount')} />
        {save.isError && <Alert type="error" showIcon title={label('error')} />}
      </Form>
    </Modal>
  );
}
