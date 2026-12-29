import { expect, test, type Page } from '@playwright/test';
import { btn, start, tap } from './helpers';

const talk = (page: Page) => page.getByRole('region', { name: 'Conversation' });
const box = async (page: Page, css: string) => (await talk(page).locator(css).boundingBox())!;

for (const [who, place, name] of [['ECHO', 'The ECHO terminal', 'ECHO'], ['Juno', 'The planter', 'Juno Marr']]) {
  test(`${who} is shown close up beside their name and words`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await start(page);
    await tap(page, place);
    await expect(talk(page).getByRole('heading', { name })).toBeVisible();
    await page.waitForTimeout(400); // let the screen finish arriving
    const face = await box(page, '.portrait');
    const words = await box(page, '.speech');
    const heading = await box(page, 'h2');
    expect(face.height).toBeGreaterThanOrEqual(220);
    expect(face.x + face.width).toBeLessThanOrEqual(heading.x);
    // The head breaks out over the top of the box.
    expect(face.y).toBeLessThan(words.y - 20);
    expect(face.y + face.height).toBeLessThanOrEqual(721);
    // A crop of the drawing, not the whole figure.
    const width = await talk(page).locator('.portrait').evaluate((s) => (s as SVGSVGElement).viewBox.baseVal.width);
    expect(width).toBeLessThanOrEqual(380);
  });
}

test('on a phone the close-up sits above the words', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await tap(page, 'The planter');
  const face = await box(page, '.portrait');
  const words = await box(page, '.typed');
  expect(face.height).toBeGreaterThanOrEqual(120);
  expect(face.y + face.height).toBeLessThanOrEqual(words.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('nobody is talking at the viewscreen, so there is no close-up', async ({ page }) => {
  await start(page);
  await btn(page, 'The viewscreen').click();
  await expect(talk(page)).toBeVisible();
  await expect(talk(page).locator('.portrait')).toHaveCount(0);
});

test('on a phone the close-up stays clear of the places above it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await tap(page, 'The ECHO terminal');
  await page.waitForTimeout(400);
  const face = await box(page, '.portrait');
  for (const place of await page.locator('.hotspot').all()) {
    const b = (await place.boundingBox())!;
    expect(b.y + b.height).toBeLessThanOrEqual(face.y);
  }
});

test('the pale edge follows the drawing, not the sides of the crop', async ({ page }) => {
  await start(page);
  await tap(page, 'The planter');
  // Drawn on the picture inside the crop, so where the crop cuts a limb it cuts the edge too.
  await expect(talk(page).locator('.portrait image')).toHaveAttribute('filter', /^url\(#/);
  expect(await talk(page).locator('.portrait').evaluate((el) => getComputedStyle(el).filter)).toBe('none');
});
