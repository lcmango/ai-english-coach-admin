import { useIntl } from '@umijs/max';
import { Alert, Form, Input, Modal } from 'antd';
import type { LessonPackage, LessonPackageInput } from '@/types/tutors';
import { parseFen, yuan } from '../pricing';
import { validSubject } from './fields';

export type PackageAction =
  | { type: 'add' }
  | { type: 'edit' | 'toggle'; item: LessonPackage };

type Props = {
  action: PackageAction;
  saving: boolean;
  failed: boolean;
  onCancel: () => void;
  onSave: (input: LessonPackageInput) => void;
};

type Fields = { subject: string; quantity: string; amount: string };

export default function PackageModal({
  action,
  saving,
  failed,
  onCancel,
  onSave,
}: Props) {
  const { formatMessage } = useIntl();
  const [form] = Form.useForm<Fields>();
  const label = (key: string) =>
    formatMessage({ id: `tutors.packages.${key}` });
  const error = failed && (
    <Alert type="error" showIcon title={label('saveError')} />
  );
  const common = {
    open: true,
    confirmLoading: saving,
    onCancel,
    cancelButtonProps: { disabled: saving },
  };
  if (action.type === 'toggle') {
    const { item } = action;
    const verb = item.is_active ? 'unpublish' : 'publish';
    return (
      <Modal
        {...common}
        title={label(verb)}
        okText={label(verb)}
        onOk={() => onSave({ ...item, is_active: !item.is_active })}
      >
        <p>
          {formatMessage(
            { id: `tutors.packages.${verb}Confirm` },
            { name: item.subject },
          )}
        </p>
        {error}
      </Modal>
    );
  }
  const item = action.type === 'edit' ? action.item : undefined;
  function submit(values: Fields) {
    const amount = parseFen(values.amount);
    if (amount === undefined) return;
    onSave({
      subject: values.subject.trim(),
      quantity: Number(values.quantity),
      amount,
      is_active: item?.is_active ?? false,
    });
  }
  return (
    <Modal
      {...common}
      title={label(item ? 'editTitle' : 'add')}
      okText={label('save')}
      onOk={() => form.submit()}
    >
      <Form
        form={form}
        layout="vertical"
        disabled={saving}
        initialValues={
          item && {
            subject: item.subject,
            quantity: String(item.quantity),
            amount: yuan(item.amount),
          }
        }
        onFinish={submit}
      >
        <Form.Item
          name="subject"
          label={label('subject')}
          required
          rules={[
            {
              validator: (_, value) =>
                validSubject(value)
                  ? Promise.resolve()
                  : Promise.reject(new Error(label('invalidSubject'))),
            },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="quantity"
          label={label('quantity')}
          rules={[
            {
              required: true,
              pattern: /^(?:[1-9]\d{0,3}|10000)$/,
              message: label('invalidQuantity'),
            },
          ]}
        >
          <Input inputMode="numeric" />
        </Form.Item>
        <Form.Item
          name="amount"
          label={label('amount')}
          required
          rules={[
            {
              validator: (_, value) =>
                parseFen(value) !== undefined
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error(formatMessage({ id: 'tutors.invalidAmount' })),
                    ),
            },
          ]}
        >
          <Input prefix="¥" inputMode="decimal" />
        </Form.Item>
        {!item && <Alert type="info" showIcon title={label('draft')} />}
        {error}
      </Form>
    </Modal>
  );
}
