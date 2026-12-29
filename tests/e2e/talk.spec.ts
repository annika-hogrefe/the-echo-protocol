import { expect, test, type Page } from '@playwright/test';
import { btn, start, tap } from './helpers';

const talk = (page: Page) => page.getByRole('region', { name: 'Conversation' });
const figure = async (page: Page, who: string) => (await page.locator(`.scene-art [data-who="${who}"]`).boundingBox())!;
/** The view glides in, so wait for it to stop. */
const settled = (page: Page) => page.waitForTimeout(1200);

for (const [who, place, name, side] of [['echo', 'The ECHO terminal', 'ECHO', 'left'], ['juno', 'The planter', 'Juno Marr', 'right']] as const) {
  for (const [w, h] of [[1280, 720], [1920, 1080]]) {
    test(`at ${w}x${h} the view closes in on ${who}, with the words on their ${side}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await start(page);
      const before = await figure(page, who);
      await tap(page, place);
      await settled(page);
      const body = await figure(page, who);
      expect(body.width).toBeGreaterThan(before.width * 1.8);
      // The whole character is still in the window.
      expect(body.x).toBeGreaterThanOrEqual(0);
      expect(body.x + body.width).toBeLessThanOrEqual(w);
      const words = (await talk(page).locator('.speech').boundingBox())!;
      const heading = (await talk(page).getByRole('heading', { name }).boundingBox())!;
      // The panel comes right up to the speaker.
      const edge = (await talk(page).boundingBox())!;
      if (side === 'left') expect(edge.x + edge.width).toBeGreaterThanOrEqual(body.x + 10);
      else expect(edge.x).toBeLessThanOrEqual(body.x + body.width);
      if (side === 'left') expect(words.x + words.width).toBeLessThanOrEqual(body.x + 20);
      else expect(words.x).toBeGreaterThanOrEqual(body.x + body.width - 20);
      expect(heading.y + heading.height).toBeLessThanOrEqual(h);
      // A see-through panel with clipped corners, the name in a solid tab, and no cut-out portrait.
      const panel = await talk(page).evaluate((el) => {
        const s = getComputedStyle(el, '::before');
        return { fill: s.backgroundColor, shape: s.clipPath, tab: getComputedStyle(el.querySelector('h2')!).backgroundColor };
      });
      expect(panel.shape).toContain('polygon');
      expect(panel.fill).toMatch(/\/ 0\.\d+\)|rgba\(.*, 0\.\d+\)/);
      expect(panel.tab).toBe('rgb(168, 230, 212)');
      await expect(page.locator('.portrait')).toHaveCount(0);
    });
  }
}

test('the view pulls back when the talking stops', async ({ page }) => {
  await start(page);
  const before = await figure(page, 'juno');
  await tap(page, 'The planter');
  await settled(page);
  await tap(page, 'Leave them to it');
  await settled(page);
  expect((await figure(page, 'juno')).width).toBeLessThan(before.width * 1.15);
  await expect(btn(page, 'The planter')).toBeVisible();
});

test('on a phone the picture closes in and the words follow it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  const before = await figure(page, 'echo');
  await tap(page, 'The ECHO terminal');
  await settled(page);
  const frame = (await page.locator('.frame').boundingBox())!;
  const body = await figure(page, 'echo');
  expect(body.width).toBeGreaterThan(before.width * 1.8);
  expect(body.x).toBeGreaterThanOrEqual(frame.x - 2);
  expect(body.x + body.width).toBeLessThanOrEqual(frame.x + frame.width + 2);
  expect((await talk(page).locator('.speech').boundingBox())!.y).toBeGreaterThanOrEqual(frame.y + frame.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('nobody is talking at the viewscreen, so the view stays wide', async ({ page }) => {
  await start(page);
  const before = await figure(page, 'juno');
  await btn(page, 'The viewscreen').click();
  await settled(page);
  expect((await figure(page, 'juno')).width).toBeLessThan(before.width * 1.15);
});
