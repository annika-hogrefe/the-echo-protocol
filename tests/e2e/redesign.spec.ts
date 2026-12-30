import { expect, test, type Page } from '@playwright/test';
import { activate, btn, gatherThree, loadDice, showClaim, start, tap, useKeyboard, loadDoor, toHideout, toMarket, toWall } from './helpers';
import { emptyRumour } from '../../src/engine/rumour';
import { newGame } from '../../src/state/reducer';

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

const openBoard = async (page: Page) => {
  await start(page);
  await gatherThree(page);
  await tap(page, 'Evidence board');
};
const column = (page: Page, name: string) => page.getByRole('region', { name });
const SHUT = 'People were shut behind that door';

test('the board shows one claim at a time', async ({ page }) => {
  await openBoard(page);
  await expect(page.getByRole('group', { name: SHUT, exact: true })).toBeVisible();
  await expect(page.getByRole('group', { name: 'The Outpost was empty', exact: true })).toHaveCount(0);
  await showClaim(page, 'The Outpost was empty');
  await expect(page.getByRole('group', { name: 'The Outpost was empty', exact: true })).toBeVisible();
  await expect(page.getByRole('group', { name: SHUT, exact: true })).toHaveCount(0);
});

test('an item is moved between the columns and taken off again, by keyboard', async ({ page }) => {
  await openBoard(page);
  useKeyboard(page);
  const tray = column(page, 'Not placed against this claim');
  await expect(tray.getByRole('button')).toHaveCount(3);
  await expect(btn(page, 'Take it off')).toHaveCount(0);
  await activate(page, btn(page, 'The transmission'));
  const place = page.getByRole('group', { name: `Link to: ${SHUT}` });
  await activate(page, place.getByRole('button', { name: 'Doesn’t settle it' }));
  await expect(column(page, 'Doesn’t settle it').getByRole('button', { name: 'The transmission' })).toBeVisible();
  await activate(page, place.getByRole('button', { name: 'Contradicts it' }));
  await expect(column(page, 'Contradicts it').getByRole('button', { name: 'The transmission' })).toBeVisible();
  await expect(btn(page, new RegExp(`^${SHUT}`))).toContainText('1 placed');
  await activate(page, btn(page, 'Take it off'));
  await expect(tray.getByRole('button', { name: 'The transmission' })).toBeVisible();
  await expect(place.getByRole('button').first()).toBeFocused();
});

test('on a phone, choosing an item brings its details into view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openBoard(page);
  await tap(page, 'The transmission');
  await expect(page.getByRole('complementary', { name: 'Selected evidence' }).getByRole('heading', { level: 2 })).toBeInViewport();
});

const scenes: [string, (page: Page) => Promise<unknown>][] = [
  ['lift', async (page) => {
    await page.goto('./');
    await page.evaluate((s) => localStorage.setItem('echo-protocol/save', s), JSON.stringify({ ...newGame('Rin', 'auditor'), chapter: 2, place: 'arrival', nodeId: 'arrival', rumour: emptyRumour(), flags: { 'chapter1-done': true } }));
    await page.reload();
    await tap(page, 'Continue');
  }],
  ['wall', (page) => toWall(page)],
  ['market', (page) => toMarket(page)],
  ['hideout', (page) => toHideout(page)],
  ['door', (page) => loadDoor(page)],
];
for (const [name, go] of scenes) {
  test(`the ${name} is drawn in layers like the Atrium, and can be held still`, async ({ page }) => {
    await go(page);
    const art = page.locator(`svg.${name === 'market' ? 'stall-art' : `${name}-art`}`);
    await expect(art.locator('[data-depth="back"]')).toHaveCount(1);
    await expect(art.locator('[data-depth="front"]')).toHaveCount(1);
    await expect(art.locator('.scan')).toHaveCount(1);
    await expect(art.locator('.mote')).not.toHaveCount(0);
    expect(await running(page, `svg.scene-art`)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(() => running(page, 'svg.scene-art')).toBe(0);
  });
}
