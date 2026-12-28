import { expect, test } from '@playwright/test';

test('loads the title', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./');

  await expect(page.getByRole('heading', { level: 1, name: 'The Echo Protocol' })).toBeVisible();
  expect(errors).toEqual([]);
});
