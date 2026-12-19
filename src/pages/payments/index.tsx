import { PageContainer } from '@ant-design/pro-components';
import { useIntl } from '@umijs/max';
import { Button, Card, Form, Input } from 'antd';
import { useState } from 'react';
import PaymentOrders from '@/components/PaymentOrders';
import type { AdminPayment, PaymentFilters } from '@/types/payments';
import RefundModal from './RefundModal';

export default function PaymentsPage() {
  const { formatMessage } = useIntl();
  const label = (key: string) => formatMessage({ id: `payments.${key}` });
  const [form] = Form.useForm<PaymentFilters>();
  const [filters, setFilters] = useState<PaymentFilters>({});
  const [order, setOrder] = useState<AdminPayment>();
  function search(values: PaymentFilters) {
    setFilters({
      userId: values.userId?.trim(),
      orderNumber: values.orderNumber?.trim(),
    });
  }
  return (
    <PageContainer title={formatMessage({ id: 'menu.payments' })}>
      <div className="mb-5">
        <Form layout="inline" form={form} onFinish={search} className="gap-y-3">
          <Form.Item
            name="userId"
            label={label('user')}
            rules={[
              {
                transform: (value?: string) => value?.trim(),
                pattern: /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i,
                message: label('invalidUser'),
              },
            ]}
          >
            <Input allowClear />
          </Form.Item>
          <Form.Item name="orderNumber" label={label('order')}>
            <Input allowClear />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {label('search')}
          </Button>
          <Button
            className="ml-2"
            onClick={() => {
              form.resetFields();
              setFilters({});
            }}
          >
            {label('reset')}
          </Button>
        </Form>
      </div>
      <Card>
        {/* 切换筛选条件时重置分页及展开行，避免沿用上一组查询的偏移量。 */}
        <PaymentOrders
          key={JSON.stringify(filters)}
          filters={filters}
          onRefund={setOrder}
        />
      </Card>
      {order && (
        <RefundModal order={order} onClose={() => setOrder(undefined)} />
      )}
    </PageContainer>
  );
}
