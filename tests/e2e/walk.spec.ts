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
  test(`at ${w}x${h} the planter and terminal labels sit just above their characters`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    const art = (await page.locator('.scene-art').boundingBox())!;
    // Heights in the drawing where Juno's antlers and ECHO's eyestalks begin.
    for (const [label, head] of [['.hotspot-juno', 0.6], ['.hotspot-terminal', 0.55]] as const) {
      const box = (await page.locator(label).boundingBox())!;
      const gap = head - (box.y + box.height - art.y) / art.height;
      expect(gap, label).toBeGreaterThan(0.005);
      expect(gap, label).toBeLessThan(0.05);
    }
  });
}
