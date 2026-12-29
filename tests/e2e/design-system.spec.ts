import { expect, test, type Page } from '@playwright/test';
import { chooseAccount, finish, firstPass, gatherThree, loadDice, newItems, rate, start, tap, toAccount, type Account } from './helpers';

/** The interface colours, taken from the Atrium art. Status colours are the last three. */
const PALETTE = ['#02050a', '#050b12', '#08111a', '#10222e', '#1e3b49', '#3a6a74', '#a8e6d4', '#ddebdd',
  '#e8f1ea', '#9dbdb6', '#5d7a7c', '#8fd1a0', '#e0b46a', '#f2735b']
  .map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(','));

const strays = (page: Page) => page.evaluate(async (palette) => {
  // A hover transition can be cancelled partway and replaced, so wait until none are left.
  // The ambient drift never ends, so it is left out.
  const ending = () => document.getAnimations().filter((a) => a.effect!.getTiming().iterations !== Infinity);
  while (ending().length) await Promise.allSettled(ending().map((a) => a.finished));
  const out = new Set<string>();
  const check = (value: string, where: string) => {
    for (const m of value.matchAll(/rgba?\(([^)]+)\)/g)) {
      const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).map(Number);
      if (a !== 0 && !palette.includes(`${r},${g},${b}`)) out.add(`${where}: ${m[0]}`);
    }
  };
  for (const el of document.querySelectorAll<HTMLElement>('body, body *')) {
    if (el.matches('option, input[type=radio]') || !el.getClientRects().length) continue;
    const s = getComputedStyle(el);
    const name = `${el.tagName}.${el.getAttribute('class') ?? ''}`;
    check(s.backgroundColor, `${name} background`);
    check(s.backgroundImage, `${name} image`);
    check(s.color, `${name} text`);
    check(s.boxShadow, `${name} shadow`);
    check(s.textShadow, `${name} text shadow`);
    if (parseFloat(s.borderTopWidth) > 0) check(s.borderTopColor, `${name} border`);
    if (el instanceof SVGElement) { check(s.stroke, `${name} stroke`); check(s.fill, `${name} fill`); }
    const family = s.fontFamily.split(',')[0].replaceAll('"', '');
    if (!['Space Grotesk', 'IBM Plex Mono'].includes(family)) out.add(`${name} font: ${family}`);
    if (parseFloat(s.borderTopLeftRadius) > 8) out.add(`${name} radius: ${s.borderTopLeftRadius}`);
  }
  return [...out].slice(0, 12);
}, PALETTE);

for (const account of ['harmony', 'frequency', 'witnesses'] as Account[]) {
  test(`every screen uses only the system palette and type (${account})`, async ({ page }) => {
    await loadDice(page, 15);
    await page.goto('./');
    expect(await strays(page), 'cover').toEqual([]);
    await tap(page, 'New game');
    expect(await strays(page), 'character').toEqual([]);
    await toAccount(page);
    await tap(page, 'Evidence board', 'Planter tag');
    expect(await strays(page), 'board').toEqual([]);
    await tap(page, 'Investigator');
    expect(await strays(page), 'sheet').toEqual([]);
    await tap(page, 'The Atrium');
    await chooseAccount(page, account);
    await tap(page, 'The viewscreen');
    expect(await strays(page), 'revisit').toEqual([]);
    await tap(page, /Accept that the door|Remember the name|Note the missing/, 'See your two front pages');
    expect(await strays(page), 'front pages').toEqual([]);
  });
}

test('the main action is the accent colour and others are not', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/);
  const bg = (name: string) => page.getByRole('button', { name, exact: true }).evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await bg('Roll')).toBe('rgb(168, 230, 212)');
  expect(await bg('Not now')).not.toBe('rgb(168, 230, 212)');
});

test('navigation is one compact row on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadDice(page, 15);
  await toAccount(page);
  await chooseAccount(page, 'harmony');
  await finish(page);
  expect((await page.getByRole('navigation').boundingBox())!.height).toBeLessThanOrEqual(80);
});

test('every navigation control is on screen on a phone, errata included', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadDice(page, 15);
  await start(page);
  await gatherThree(page);
  await firstPass(page, ['The Outpost was empty', 'likely']);
  await newItems(page);
  await tap(page, 'Evidence board');
  await rate(page, 'The Outpost was empty', 'unproven');
  const nav = page.getByRole('navigation');
  await expect(nav.getByRole('button')).toHaveCount(7);
  for (const button of await nav.getByRole('button').all()) await expect(button).toBeInViewport({ ratio: 1 });
  expect((await nav.boundingBox())!.height).toBeLessThanOrEqual(80);
  for (const name of ['The Atrium', 'Investigator', 'Evidence board', 'Errata (1)', 'Steady signal: off', 'Sound: on', 'Cover'])
    await expect(nav.getByRole('button', { name, exact: true })).toBeVisible();
});
