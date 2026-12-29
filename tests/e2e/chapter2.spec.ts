import { expect, test } from '@playwright/test';
import { btn, tap, toUndercurrent } from './helpers';

test('the two front pages lead down to the Undercurrent', async ({ page }) => {
  await toUndercurrent(page);
  await expect(page.getByRole('heading', { name: 'The Undercurrent' })).toBeVisible();
  for (const name of ['Read the relay post', 'Read the bulletin']) await expect(btn(page, name)).toBeVisible();
});

test('both documents reach the board, and only the first one read earns trust', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('echo-protocol/save')!));
  expect(state.board.collected).toEqual(expect.arrayContaining(['ev.bulletin', 'ev.relayPost']));
  expect([state.trust.harmony, state.trust.frequency, state.place]).toEqual([5, 1, 'map']);
  await tap(page, 'Evidence board');
  await expect(page.getByRole('group', { name: 'People will be sealed in tonight', exact: true })).toBeVisible();
});

test('the map offers only what is built', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  await expect(btn(page, 'The market')).toBeVisible();
  await expect(page.getByText('PLACEHOLDER: Relay wall')).toBeVisible();
  await expect(page.getByRole('button', { name: /relay wall|hideout/i })).toHaveCount(0);
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', '1');
  await expect(page.getByRole('main')).toBeFocused();
});

test('the arrival and the map fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toUndercurrent(page);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(await wide()).toBeLessThanOrEqual(0);
  await tap(page, 'Read the relay post', 'Read the bulletin', 'Look around');
  expect(await wide()).toBeLessThanOrEqual(0);
});
