import { expect, test } from '@playwright/test';

test.use({ locale: 'zh-CN' });

test('paginates and searches on the server, opens details, and switches language', async ({
  page,
}) => {
  const student = {
    id: '76fe5da3-0d9d-4079-8c80-2ddaf35bec95',
    username: 'lin',
    display_name: '小林',
    created_at: '2026-12-15T06:30:00Z',
  };
  await page.route('**/api/v1/admin/auth/me', (route) =>
    route.fulfill({
      json: { id: 'admin', username: 'operator', role: 'admin' },
    }),
  );
  await page.route('**/api/v1/admin/students?*', (route) => {
    const params = new URL(route.request().url()).searchParams;
    const currentPage = Number(params.get('page'));
    const keyword = params.get('keyword');
    return route.fulfill({
      json: {
        items: keyword
          ? [student]
          : [{ ...student, username: `page-${currentPage}` }],
        total: keyword ? 1 : 25,
        page: currentPage,
        page_size: Number(params.get('page_size')),
      },
    });
  });
  await page.route(`**/api/v1/admin/students/${student.id}`, (route) =>
    route.fulfill({
      json: {
        ...student,
        lesson_credits: { available: 3, frozen: 1, consumed: 0 },
      },
    }),
  );

  await page.goto('/');
  await expect(page.getByRole('heading', { name: '学员管理' })).toBeVisible();
  await expect(page.getByText('page-1')).toBeVisible();

  await page.locator('.ant-pagination-item-2').click();
  await expect(page.getByText('page-2')).toBeVisible();
  await expect(page).toHaveURL(/page=2/);

  await page.getByPlaceholder('按用户名搜索').fill('lin');
  await page.getByPlaceholder('按用户名搜索').press('Enter');
  await expect(page).toHaveURL(/page=1&page_size=20&keyword=lin/);
  await expect(page.getByText('共 1 条')).toBeVisible();

  await page.getByRole('link', { name: '查看详情' }).click();
  await expect(page.getByRole('heading', { name: '学员详情' })).toBeVisible();
  await expect(page.getByText('3 节')).toBeVisible();
  await expect(page.getByText('0 节')).toBeVisible();
  await page.getByRole('link', { name: '返回学员列表' }).click();
  await expect(page.getByPlaceholder('按用户名搜索')).toHaveValue('lin');

  await page.getByRole('button', { name: '语言切换' }).hover();
  await page.getByRole('menuitem', { name: /English/ }).click();
  await expect(page.getByRole('heading', { name: 'Students' })).toBeVisible();
  await expect(page.getByPlaceholder('Search by username')).toHaveValue('lin');
});
