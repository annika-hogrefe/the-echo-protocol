import { expect, test, type Page } from '@playwright/test';
import { loadDice, start, tap } from './helpers';

const running = (page: Page, root: string) => page.evaluate((sel) => document.getAnimations()
  .map((a) => (a.effect as KeyframeEffect).target!)
  .filter((t) => t.closest(sel)).length, root);

test('the cover is the station from outside, and it turns slowly like a planet', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'The Echo Protocol' })).toBeVisible();
  for (const part of ['.ring-turn', '.planet-turn', '.moon', '.echo-ring']) {
    const moving = page.locator(`.cover-art ${part}`).first();
    const style = await moving.evaluate((e) => { const s = getComputedStyle(e); return [s.animationName, parseFloat(s.animationDuration), s.animationIterationCount] as const; });
    expect(style[0], part).not.toBe('none');
    expect(style[1], `${part} is slow`).toBeGreaterThanOrEqual(20);
    expect(style[2], part).toBe('infinite');
  }
  const at = () => page.locator('.cover-art .ring-turn').evaluate((e) => getComputedStyle(e).transform);
  const before = await at();
  await page.waitForTimeout(600);
  expect(await at()).not.toBe(before);
});

test('reduced motion holds the cover still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('.cover-art .ring-turn')).toHaveCount(1);
  expect(await running(page, '.cover-art')).toBe(0);
});

for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 810 }]) {
  test(`Door 7 is on screen on the cover at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('./');
    await expect(page.locator('.cover-art .door-seven')).toBeInViewport({ ratio: 1 });
  });
}

const openCheck = async (page: Page) => {
  await loadDice(page, 14);
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/);
  return page.getByTestId('dice');
};
const animation = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((e) => getComputedStyle(e).animationName);

test('before a roll the core waits, with no number in it', async ({ page }) => {
  const dice = await openCheck(page);
  await expect(dice.locator('.die')).toHaveCount(1);
  await expect(dice.locator('.die text')).toHaveCount(0);
});

test('rolling spins the core and then shows the number that was rolled', async ({ page }) => {
  const dice = await openCheck(page);
  await tap(page, 'Roll');
  await expect(dice.locator('.die text')).toHaveText('14');
  expect(await animation(page, '.die .ring')).not.toBe('none');
  expect(await animation(page, '.die text')).not.toBe('none');
  expect(await animation(page, '.dice .outcome')).not.toBe('none');
  // The words are in the page at once, whatever the picture is doing.
  await expect(dice.getByRole('status')).toContainText('14 + ');
  await expect(dice.getByRole('button', { name: 'Continue' })).toBeVisible();
});

test('with reduced motion the result is there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dice = await openCheck(page);
  await tap(page, 'Roll');
  await expect(dice.locator('.die text')).toHaveText('14');
  expect(await running(page, '.dice')).toBe(0);
});

for (const size of [{ width: 1280, height: 720 }, { width: 1440, height: 810 }]) {
  test(`after a roll the way on is on screen at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    const dice = await openCheck(page);
    await tap(page, 'Roll');
    await expect(dice.getByRole('button', { name: 'Continue' })).toBeInViewport({ ratio: 1 });
  });
}
