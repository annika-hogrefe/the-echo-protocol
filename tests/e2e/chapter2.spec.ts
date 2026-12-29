import { expect, test } from '@playwright/test';
import { activate, btn, stackSlips, tap, toMarket, toUndercurrent, toWall, useKeyboard } from './helpers';

test('the two front pages lead down to the Undercurrent', async ({ page }) => {
  await toUndercurrent(page);
  await expect(page.getByRole('heading', { name: 'The Undercurrent' })).toBeVisible();
  for (const name of ['Read the relay post', 'Read the bulletin']) await expect(btn(page, name)).toBeVisible();
});

test('both documents reach the board, and only the first one read earns trust', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('echo-protocol/save')!));
  expect(state.board.collected).toEqual(expect.arrayContaining(['ev.bulletin', 'ev.relayPost']));
  expect([state.trust.harmony, state.trust.frequency, state.place]).toEqual([5, 1, 'map']);
  await tap(page, 'Evidence board');
  await expect(page.getByRole('group', { name: 'People will be sealed in tonight', exact: true })).toBeVisible();
});

test('the map offers only what is built', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  await expect(btn(page, 'The market')).toBeVisible();
  await expect(btn(page, 'Relay wall')).toBeVisible();
  await expect(page.getByRole('button', { name: /hideout/i })).toHaveCount(0);
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', '1');
  await expect(page.getByRole('main')).toBeFocused();
});

test('the arrival and the map fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toUndercurrent(page);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(await wide()).toBeLessThanOrEqual(0);
  await tap(page, 'Read the relay post', 'Read the bulletin', 'Look around');
  expect(await wide()).toBeLessThanOrEqual(0);
});

const saved = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('echo-protocol/save')!));
const stage = (page: import('@playwright/test').Page) => page.locator('[data-stage]');

test('the rumour moves when you leave, not before, and only once', async ({ page }) => {
  await toMarket(page);
  await tap(page, 'The door recorder', 'Read the paper strip', 'Step back');
  await expect(stage(page)).toHaveAttribute('data-stage', '1');
  await page.reload();
  await tap(page, 'Continue');
  await expect(stage(page)).toHaveAttribute('data-stage', '1');
  await tap(page, 'Leave the market');
  await expect(stage(page)).toHaveAttribute('data-stage', '2');
  await expect(page.getByRole('main')).toBeFocused();
  await tap(page, 'The market');
  await expect(page.locator('[data-layer="queue"]')).toHaveCount(1);
  await tap(page, 'Leave the market');
  await expect(stage(page)).toHaveAttribute('data-stage', '2');
});

test('only the strip persuades Dessa', async ({ page }) => {
  await toMarket(page);
  await tap(page, 'The door recorder', 'Read the paper strip', 'Step back', 'Dessa', 'Show them the bulletin');
  await tap(page, 'Go on');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('I’ve read it');
  expect((await saved(page)).rumour.intervened).toEqual([]);
  await tap(page, 'Try something else', 'Show them the recorder strip');
  expect((await saved(page)).rumour.intervened).toEqual(['market']);
  await tap(page, 'Ask about their own shutter');
  await tap(page, 'Go on');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('Me.');
});

test('Tam’s account is the post’s own author, and says so when asked', async ({ page }) => {
  await toMarket(page);
  await tap(page, 'Tam', 'Ask what they saw', 'Ask who wrote the post');
  await tap(page, 'Go on');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('I did.');
  expect((await saved(page)).board.collected).toContain('ev.tamAccount');
});

test('the market can be played by keyboard on a phone, whoever you are talking to', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  useKeyboard(page);
  await toMarket(page);
  for (const who of ['Tam', 'Dessa', 'The door recorder']) {
    await activate(page, btn(page, who));
    const talk = (await page.getByRole('region', { name: 'Conversation' }).boundingBox())!;
    for (const name of ['Tam', 'Dessa', 'The door recorder', 'Leave the market']) {
      const box = (await btn(page, name).boundingBox())!;
      await expect(btn(page, name)).toBeVisible();
      expect(box.y + box.height <= talk.y || box.y >= talk.y + talk.height, `${who}: ${name}`).toBe(true);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

for (const [w, h] of [[1280, 720], [1600, 900]]) {
  test(`at ${w}x${h} the market’s three places can all be clicked`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await toMarket(page);
    for (const name of ['Tam', 'Dessa', 'The door recorder']) {
      await btn(page, name).click({ trial: true });
    }
  });
}

test('the map says in words what changed, with Dessa’s help and without it', async ({ page }) => {
  const changed = () => page.getByRole('region', { name: /The rumour/ });
  await toMarket(page);
  await tap(page, 'The door recorder', 'Read the paper strip', 'Step back');
  await tap(page, 'Leave the market');
  await expect(changed()).toContainText('It has grown since you arrived.');
  await tap(page, 'The market', 'Dessa', 'Show them the recorder strip', 'Leave them to it', 'Leave the market');
  await expect(changed()).toContainText('Dessa is telling people what the strip shows.');
  await expect(changed()).toContainText('The next rise will not take hold.');
  await expect(changed()).not.toContainText('grown');
});

test('Chapter 2 does not promise an ability that is not built', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Investigator');
  const ability = page.getByRole('region', { name: 'Ability' });
  await expect(ability).toContainText('Not usable yet: still being made.');
  await expect(ability).not.toContainText('Available from Chapter 2');
});

test('the wall: stack by keyboard, read the list, pin the stacks', async ({ page }) => {
  useKeyboard(page);
  await toWall(page);
  await activate(page, btn(page, 'Oru'));
  await expect(btn(page, /Read the list/)).toHaveCount(0);
  await tap(page, 'Ask about the paper', 'Say you will come back');
  await activate(page, btn(page, 'The message slips'));
  await expect(btn(page, 'Pin your stacks to the wall')).toHaveCount(0);
  await stackSlips(page);
  await expect(btn(page, 'Pin your stacks to the wall')).toHaveCount(0);
  await page.reload();
  await tap(page, 'Continue');
  await expect(page.getByRole('group', { name: 'Slip 5', exact: true }).getByRole('button', { name: 'Right stack' })).toHaveAttribute('aria-pressed', 'true');
  await tap(page, 'Step back', 'Oru', 'Read the list Oru is holding');
  expect((await saved(page)).board.collected).toContain('ev.list');
  await tap(page, 'Ask who they lost', 'Leave them be', 'The message slips', 'Pin your stacks to the wall');
  expect((await saved(page)).rumour.intervened).toEqual(['wall']);
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('all one post');
  await tap(page, 'Step back', 'Leave the wall');
  await expect(stage(page)).toHaveAttribute('data-stage', '2');
  await expect(page.getByRole('region', { name: /The rumour/ })).toContainText('it is all one post');
});

test('a wrong pin is pulled down and can be sorted again', async ({ page }) => {
  await toWall(page);
  await tap(page, 'The message slips');
  await stackSlips(page, [3]);
  await tap(page, 'Step back', 'Oru', 'Read the list Oru is holding', 'Ask who they lost', 'Leave them be', 'The message slips', 'Pin your stacks to the wall');
  await expect(page.getByRole('status')).toContainText('isn’t a copy of that');
  expect((await saved(page)).rumour.intervened).toEqual([]);
  expect((await saved(page)).slips['slip.3']).toBeUndefined();
  await page.getByRole('group', { name: 'Slip 3', exact: true }).getByRole('button', { name: 'Left stack' }).click();
  await tap(page, 'Pin your stacks to the wall');
  expect((await saved(page)).rumour.intervened).toEqual(['wall']);
});

test('wall then market and market then wall end at the same step', async ({ page }) => {
  const wall = async () => {
    await tap(page, 'Relay wall', 'The message slips');
    await stackSlips(page);
    await tap(page, 'Step back', 'Oru', 'Read the list Oru is holding', 'Leave them be', 'Leave the wall');
  };
  const market = () => tap(page, 'The market', 'The door recorder', 'Read the paper strip', 'Step back', 'Leave the market');
  for (const order of [[wall, market], [market, wall]]) {
    await page.evaluate(() => localStorage.clear()).catch(() => {});
    await toUndercurrent(page);
    await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
    for (const go of order) await go();
    await expect(stage(page)).toHaveAttribute('data-stage', '3');
  }
});

test('the wall can be played on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toWall(page);
  await tap(page, 'The message slips');
  await stackSlips(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await tap(page, 'Step back', 'Oru');
  await expect(btn(page, 'Leave the wall')).toBeVisible();
});

for (const [w, h] of [[1280, 720], [1600, 900]]) {
  test(`at ${w}x${h} the wall’s places can be clicked`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await toWall(page);
    for (const name of ['The message slips', 'Oru', 'Leave the wall']) await btn(page, name).click({ trial: true });
  });
}
