import { expect, test, type Page } from '@playwright/test';
import { firstPass, gatherThree, newItems, start, tap } from './helpers';

const carried = (page: Page) => page.getByRole('region', { name: 'Inventory' });
const box = async (page: Page, css: string) => (await page.locator(css).boundingBox())!;

test('the character sheet shows who you are and what your class can do', async ({ page }) => {
  await start(page);
  await tap(page, 'Investigator');
  await expect(page.getByRole('heading', { name: 'Rin', level: 1 })).toBeVisible();
  await expect(page.locator('.dossier')).toContainText('Auditor');
  await expect(page.getByRole('region', { name: 'Attributes' }).getByRole('listitem'))
    .toHaveText(['Logic+3', 'Empathy0', 'Signal+1', 'Presence−1', 'Resolve+2']);
  await expect(page.getByRole('region', { name: 'Ability' })).toContainText('Chain of Custody');
  await expect(page.getByRole('region', { name: 'Ability' })).toContainText('Available from Chapter 2');
  await expect(page.getByRole('region', { name: 'Where you stand' }).getByRole('listitem'))
    .toHaveText(['Harmony: no opinion yet', 'Frequency: no opinion yet', 'Witnesses: no opinion yet']);
  await expect(carried(page).getByText('Empty')).toHaveCount(6);
});

test('a thing you pick up is in the inventory', async ({ page }) => {
  await start(page);
  await gatherThree(page);
  await firstPass(page);
  await newItems(page);
  await tap(page, 'Investigator');
  await expect(carried(page).getByRole('listitem').first()).toContainText('Planter tag');
  await expect(carried(page).getByText('Empty')).toHaveCount(5);
});

for (const [w, h] of [[1280, 720], [1440, 900]]) {
  test(`at ${w}x${h} you stand in the middle with the facts around you`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    await tap(page, 'Investigator');
    const me = await box(page, '.dossier .standing-figure');
    const left = await box(page, '.dossier .attributes');
    const right = await box(page, '.dossier .ability');
    const bag = await box(page, '.dossier .inventory');
    expect(left.x + left.width).toBeLessThanOrEqual(me.x);
    expect(right.x).toBeGreaterThanOrEqual(me.x + me.width);
    expect(bag.y).toBeGreaterThanOrEqual(me.y + me.height);
    expect(bag.y + bag.height).toBeLessThanOrEqual(h);
  });
}

test('on a phone the sheet stacks without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await tap(page, 'Investigator');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const me = await box(page, '.dossier .standing-figure');
  expect((await box(page, '.dossier .attributes')).y).toBeGreaterThanOrEqual(me.y + me.height);
});
