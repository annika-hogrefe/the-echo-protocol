import { expect, test, type Page } from '@playwright/test';
import { start, tap } from './helpers';

/** Where a character stands, as a share of the way across the room. */
const at = async (page: Page, who: string) => {
  const art = (await page.locator('.scene-art').boundingBox())!;
  const body = (await page.locator(`.scene-art [data-who="${who}"]`).boundingBox())!;
  return (body.x + body.width / 2 - art.x) / art.width;
};

test('you walk over to whoever or whatever you turn to, and stay there', async ({ page }) => {
  await start(page);
  const home = await at(page, 'auditor');
  await tap(page, 'The planter');
  await expect.poll(() => at(page, 'auditor')).toBeLessThan(0.42);
  await tap(page, 'Leave them to it');
  expect(await at(page, 'auditor')).toBeLessThan(0.42);
  await tap(page, 'The ECHO terminal');
  await expect.poll(() => at(page, 'auditor')).toBeGreaterThan(home);
  await tap(page, 'Leave the terminal', 'The viewscreen');
  await expect.poll(async () => Math.abs((await at(page, 'auditor')) - 0.4)).toBeLessThan(0.05);
});

test('it is a walk, not a jump, unless Steady signal is on', async ({ page }) => {
  await start(page);
  await tap(page, 'The planter');
  expect(await at(page, 'auditor')).toBeGreaterThan(0.45);
  await tap(page, 'Leave them to it', 'Steady signal: off', 'The ECHO terminal');
  expect(await at(page, 'auditor')).toBeGreaterThan(0.65);
});

for (const [w, h] of [[1280, 720], [1600, 900]]) {
  test(`at ${w}x${h} brackets frame the characters themselves, named just outside`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    const art = (await page.locator('.scene-art').boundingBox())!;
    const share = async (selector: string) => {
      const b = (await page.locator(selector).boundingBox())!;
      return { left: (b.x - art.x) / art.width, right: (b.x + b.width - art.x) / art.width, top: (b.y - art.y) / art.height, bottom: (b.y + b.height - art.y) / art.height };
    };
    // Where each character is drawn, as shares of the room.
    for (const [id, l, r, t, b] of [['juno', 0.13, 0.29, 0.6, 0.86], ['terminal', 0.73, 0.89, 0.55, 0.86]] as const) {
      const box = await share(`.hotspot-${id}`);
      expect(box.left, id).toBeLessThanOrEqual(l);
      expect(box.right, id).toBeGreaterThanOrEqual(r);
      expect(box.top, id).toBeLessThanOrEqual(t);
      expect(box.top, id).toBeGreaterThan(t - 0.09);
      expect(box.bottom, id).toBeGreaterThanOrEqual(b);
      expect((await share(`.hotspot-${id} .name`)).bottom, id).toBeLessThanOrEqual(box.top + 0.005);
    }
  });
}
