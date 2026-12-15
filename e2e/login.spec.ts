import { expect, test } from '@playwright/test';

test.use({ locale: 'zh-CN' });

test('shows the Popcorn username and password form', async ({ page }) => {
  await page.goto('/user/login');

  await expect(page.getByText('Popcorn', { exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '用户名' })).toBeVisible();
  await expect(page.getByPlaceholder('密码')).toBeVisible();
  await expect(page.getByText('手机号登录')).toHaveCount(0);
});

test('enters the requested page after one successful login', async ({
  page,
}) => {
  const admin = { id: 'test-admin', username: 'operator', role: 'admin' };
  let loginRequests = 0;

  await page.route('**/api/v1/admin/auth/login', async (route) => {
    loginRequests++;
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({
      identifier: 'operator',
      password: 'test-password',
    });
    await route.fulfill({
      json: admin,
      headers: {
        'Set-Cookie':
          'peiyu_admin_session=test-session; Path=/api/v1/admin; HttpOnly',
      },
    });
  });
  await page.route('**/api/v1/admin/auth/me', async (route) => {
    const cookie = await route.request().headerValue('cookie');
    if (cookie?.includes('peiyu_admin_session=test-session')) {
      await route.fulfill({ json: admin });
    } else {
      await route.fulfill({ status: 401 });
    }
  });

  await page.route('**/api/v1/admin/students?*', (route) =>
    route.fulfill({ json: { items: [], total: 0, page: 1, page_size: 20 } }),
  );

  const destination = '/students?from=login#session';
  await page.goto(`/user/login?redirect=${encodeURIComponent(destination)}`);
  await page.getByPlaceholder('用户名').fill('operator');
  await page.getByPlaceholder('密码').fill('test-password');
  await page.getByRole('button', { name: /登\s*录/ }).click();

  await expect(page).toHaveURL(destination);
  await expect(page.getByText('operator', { exact: true })).toBeVisible();
  expect(loginRequests).toBe(1);
});
