import { expect, test } from '@playwright/test';

test.use({ locale: 'zh-CN' });

test('checks the balance from the list and retries a lost response without duplicating the grant', async ({
  page,
}) => {
  const studentId = '76fe5da3-0d9d-4079-8c80-2ddaf35bec95';
  const student = {
    id: studentId,
    username: 'lin',
    display_name: '小林',
    created_at: '2026-12-15T06:30:00Z',
  };
  const event = {
    id: '03a34812-8bc2-455b-aade-31627c3c90de',
    booking_id: null,
    reference: null,
    phase: 'grant',
    source: 'admin_grant',
    actor: 'operator-id',
    reason: '线下收款已确认',
    available_delta: 4,
    frozen_delta: 0,
    consumed_delta: 0,
    created_at: '2026-12-15T06:30:00Z',
  };
  const keys: (string | null)[] = [];
  let available = 3;
  let balanceRequests = 0;
  const balance = () => ({ available, frozen: 1, consumed: 0 });

  await page.route('**/api/v1/admin/auth/me', (route) =>
    route.fulfill({
      json: { id: 'operator-id', username: 'operator', role: 'admin' },
    }),
  );
  await page.route('**/api/v1/admin/students?*', (route) =>
    route.fulfill({
      json: { items: [student], total: 1, page: 1, page_size: 20 },
    }),
  );
  await page.route(`**/api/v1/admin/students/${studentId}`, (route) => {
    balanceRequests++;
    return balanceRequests === 1
      ? route.fulfill({ status: 503 })
      : route.fulfill({ json: { ...student, lesson_credits: balance() } });
  });
  await page.route(
    `**/api/v1/admin/students/${studentId}/lesson-credit-events?*`,
    (route) => {
      const params = new URL(route.request().url()).searchParams;
      const currentPage = Number(params.get('page'));
      const items =
        currentPage === 2
          ? [{ ...event, reason: '历史流水' }]
          : available === 3
            ? []
            : [event];
      return route.fulfill({
        json: {
          items,
          total: available === 3 ? 0 : 21,
          page: currentPage,
          page_size: 20,
        },
      });
    },
  );
  await page.route(
    `**/api/v1/admin/students/${studentId}/lesson-credits/grants`,
    async (route) => {
      expect(route.request().postDataJSON()).toEqual({
        quantity: 4,
        reason: event.reason,
      });
      keys.push(await route.request().headerValue('idempotency-key'));
      if (keys.length === 1) {
        // The server committed the grant before the connection failed.
        available += 4;
        await route.abort('failed');
        return;
      }
      expect(keys[1]).toBe(keys[0]);
      await route.fulfill({
        status: 200,
        json: { event, lesson_credits: balance() },
      });
    },
  );

  await page.goto('/students');
  const row = page.getByRole('row').filter({ hasText: 'lin' });
  await row.getByRole('button', { name: '发放课时' }).click();
  const dialog = page.getByRole('dialog', { name: '给小林发放课时' });
  await expect(dialog.getByText('用户名：lin')).toBeVisible();
  await expect(
    dialog.getByText('无法确认当前课时余额，请重试后再发放。'),
  ).toBeVisible();
  await expect(dialog.getByRole('button', { name: '确认发放' })).toBeDisabled();
  await dialog.getByRole('button', { name: /重\s*试/ }).click();
  await expect(dialog.getByText('3 节', { exact: true })).toBeVisible();
  await dialog.getByRole('radio', { name: '4 节' }).check();
  await expect(dialog.getByText('预计发放后可预约 7 节')).toBeVisible();
  await dialog
    .getByRole('textbox', { name: '原因' })
    .fill(`  ${event.reason}  `);
  await dialog.getByRole('button', { name: '确认发放' }).click();
  await expect(
    page.getByText('暂时无法确认发放结果。请重试原操作，避免重复发放。'),
  ).toBeVisible();
  expect(keys[0]).toMatch(/^[\da-f-]{36}$/i);

  await page.reload();
  await row.getByRole('button', { name: '发放课时' }).click();
  await expect(dialog.getByText('7 节', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: '原因' })).toBeDisabled();
  await dialog.getByRole('button', { name: '重试发放' }).click();
  await expect(page.getByText('课时已发放，小林当前可预约 7 节')).toBeVisible();
  await row.getByRole('link', { name: '查看详情' }).click();
  await expect(page.getByText('7 节', { exact: true })).toBeVisible();
  await expect(page.getByText(event.reason, { exact: true })).toBeVisible();
  expect(keys).toHaveLength(2);

  await page.locator('.ant-pagination-item-2').click();
  await expect(page.getByText('历史流水')).toBeVisible();
});
