import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { chooseAccount, loadDice, start, tap, toAccount } from './helpers';

const running = (page: Page, selector: string) => page.locator(selector).evaluateAll((els) =>
  els.flatMap((e) => e.getAnimations()).filter((a) => a.playState === 'running').length);
const footage = (page: Page) => page.locator('.atrium .footage');

test('the viewscreen plays the recording in place of a placeholder and a paragraph', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen');
  await expect(page.locator('.atrium .placeholder')).toHaveCount(0);
  await expect(footage(page).getByRole('img', { name: /door marked 7.*raises a hand.*ends before/ })).toBeVisible();
  for (const part of ['.atrium .footage .shutter', '.atrium .footage .arm']) expect(await running(page, part), part).toBe(1);
  await expect(page.getByRole('region', { name: 'Conversation' })).not.toContainText('A heavy door');
});

test('the recording can be paused, and Steady signal holds it on one frame', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen', 'Pause footage');
  expect(await running(page, '.atrium .footage .shutter')).toBe(0);
  await tap(page, 'Play footage', 'Steady signal: off');
  expect(await running(page, '.atrium .footage .shutter')).toBe(0);
  await expect(footage(page).getByRole('button')).toHaveCount(0);
});

test('on a laptop it plays inside the eclipse; on a phone it is large and on screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  await tap(page, 'The viewscreen');
  const wide = (await footage(page).boundingBox())!;
  expect(Math.abs(wide.x + wide.width / 2 - 640)).toBeLessThan(3);
  const label = (await page.locator('.hotspot-screen .name').boundingBox())!;
  expect(wide.y + wide.height).toBeLessThanOrEqual(label.y);
  await page.setViewportSize({ width: 390, height: 844 });
  await tap(page, 'Step away from the screen', 'The viewscreen');
  await expect(footage(page)).toBeInViewport({ ratio: 0.8 });
  expect((await footage(page).boundingBox())!.width).toBeGreaterThan(300);
});

test('the shared copy wears its caption, and a found jump shows in the frames', async ({ page }) => {
  await loadDice(page, 15);
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/, 'Roll');
  await expect(page.locator('.die text')).toHaveText('15');
  await tap(page, 'Continue');
  await expect(footage(page).locator('.strip')).toBeVisible();
  await tap(page, 'Step back', 'Save the copy a resident is passing around');
  await expect(footage(page).locator('.caption-on-top')).toHaveText('THEY KNEW');
});

test('each lens crops the recording and says how', async ({ page }) => {
  await loadDice(page, 15);
  await toAccount(page);
  await chooseAccount(page, 'harmony');
  await tap(page, 'The viewscreen');
  await expect(footage(page).locator('.how')).toHaveText('Cropped to the door seal');
  await tap(page, /Accept that the door/, 'See your two front pages');
  await expect(page.locator('.sheet .footage')).toHaveCount(2);
  await expect(page.locator('.sheet .placeholder')).toHaveCount(0);
});

test('ECHO lights up when spoken to, and Juno’s water falls', async ({ page }) => {
  await start(page);
  await tap(page, 'The ECHO terminal');
  expect(await running(page, '.scene-art .attending')).toBe(1);
  await tap(page, 'Leave the terminal', 'The planter');
  expect(await running(page, '.scene-art .drop')).toBeGreaterThan(2);
});

test('the door-seal crop leaves the people out of frame', async ({ page }) => {
  await loadDice(page, 15);
  await toAccount(page);
  await chooseAccount(page, 'harmony');
  await tap(page, 'The viewscreen');
  const [x, y, w, h] = (await footage(page).locator('svg').getAttribute('viewBox'))!.split(' ').map(Number);
  expect(y + h).toBeLessThanOrEqual(198); // the taller figure's head starts at 198.5
  expect(x + w / 2).toBe(200);
});

test('the recording is lit and layered like the room, and copies don’t share paint', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen');
  const svg = footage(page).locator('svg');
  for (const part of ['radialGradient', 'linearGradient', 'filter', 'pattern']) expect(await svg.locator(part).count(), part).toBeGreaterThan(0);
  expect(await running(page, '.atrium .footage .haze')).toBeGreaterThan(0);
  // Every paint it asks for is its own, so two copies on one page stay independent.
  expect(await svg.evaluate((s) => [...s.querySelectorAll<SVGElement>('[style], [filter]')].every((el) =>
    [el.style.fill, el.getAttribute('filter') ?? ''].every((v) => {
      const id = /#([^")]+)/.exec(v)?.[1];
      return !id || (s.querySelector(`[id="${id}"]`) !== null && document.querySelectorAll(`[id="${id}"]`).length === 1);
    })))).toBe(true);
});

test('the still picture behind the eclipse and on the cover shows the recording’s own two people', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen');
  const figures = await footage(page).locator('.body, .limb, .fingers').evaluateAll((els) => els.map((e) => e.getAttribute('d')).filter(Boolean) as string[]);
  expect(figures.length).toBeGreaterThan(6);
  const still = readFileSync('src/art/atrium-back.svg', 'utf8');
  for (const d of figures) expect(still, d).toContain(`d="${d}"`);
});
