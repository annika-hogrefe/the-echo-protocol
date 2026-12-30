import { expect, test, type Page } from '@playwright/test';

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
