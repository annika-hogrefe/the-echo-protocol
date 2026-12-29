import { expect, test } from '@playwright/test';
import { activate, btn, stackSlips, tap, toMarket, toUndercurrent, toWall, useKeyboard, loadDice, toHideout } from './helpers';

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

test('the map offers all three places', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  await expect(btn(page, 'The market')).toBeVisible();
  await expect(btn(page, 'Relay wall')).toBeVisible();
  await expect(btn(page, 'KAI’s hideout')).toBeVisible();
  await expect(page.getByText('PLACEHOLDER')).toHaveCount(0);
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

test('the character sheet says the ability can be used here', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Investigator');
  const ability = page.getByRole('region', { name: 'Ability' });
  await expect(ability).toContainText('From Chapter 2.');
  await expect(ability).not.toContainText('Used.');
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

const listen = (page: import('@playwright/test').Page) => tap(page, 'The audio deck', 'Play it and listen behind the voice', 'Step back');

test('playing the recording gives the slip, with its words on screen and the sound off', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('echo-protocol/sound', 'off'));
  await toHideout(page);
  await tap(page, 'The audio deck', 'Play it and listen behind the voice');
  const talk = page.getByRole('region', { name: 'Conversation' });
  await expect(talk).toContainText('[three-note deck chime]');
  await expect(talk).toContainText('seal test, 02:40, alarm muted');
  expect((await saved(page)).board.collected).toEqual(expect.arrayContaining(['ev.audio', 'ev.slip']));
  await tap(page, 'Step back', 'Leave the hideout');
  await expect(stage(page)).toHaveAttribute('data-stage', '2');
});

test('the chime notice joins the board only after the recording', async ({ page }) => {
  await toHideout(page);
  await tap(page, 'The station notice');
  await expect(btn(page, 'Compare it with the recording')).toHaveCount(0);
  await tap(page, 'Step back');
  await listen(page);
  await tap(page, 'The station notice', 'Compare it with the recording');
  expect((await saved(page)).board.collected).toContain('ev.chimeNotice');
  expect((await saved(page)).board.errata).toEqual([]);
});

test('KAI pulls the audio on a good roll, and a reload does not roll again', async ({ page }) => {
  await loadDice(page, 18);
  await toHideout(page);
  await listen(page);
  await tap(page, 'KAI', /Ask him to pull the audio/, 'Roll');
  await expect(btn(page, 'Leave the hideout')).toHaveCount(0);
  await expect(page.locator('.hotspot-deck')).toBeDisabled();
  const rolled = (await saved(page)).lastCheck.result.dice;
  await page.reload();
  await tap(page, 'Continue');
  await expect(btn(page, 'Roll')).toHaveCount(0);
  expect((await saved(page)).lastCheck.result.dice).toEqual(rolled);
  await page.getByTestId('dice').getByRole('button', { name: 'Continue' }).click();
  expect((await saved(page)).rumour.intervened).toEqual(['hideout']);
  await tap(page, 'Step back', 'KAI');
  await expect(btn(page, /pull the audio|Challenge him/)).toHaveCount(0);
});

test('a failed talk closes it, but the source and the paused message can still be asked about', async ({ page }) => {
  await loadDice(page, 2);
  await toHideout(page);
  await listen(page);
  await tap(page, 'KAI', /Ask him to pull the audio/, 'Roll');
  await page.getByTestId('dice').getByRole('button', { name: 'Continue' }).click();
  const state = await saved(page);
  expect([state.rumour.intervened, state.flags['kai-failed']]).toEqual([[], true]);
  await tap(page, 'Step back', 'KAI', 'Ask where the recording came from');
  await tap(page, 'Go on');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('Not from last night');
  await tap(page, 'Say something else', 'Ask about the paused message');
  await expect(btn(page, /play/i)).toHaveCount(0);
});

for (const [w, h] of [[1280, 720], [1600, 900]]) {
  test(`at ${w}x${h} the hideout’s places can be clicked`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await toHideout(page);
    for (const name of ['The audio deck', 'The station notice', 'KAI', 'Leave the hideout']) await btn(page, name).click({ trial: true });
  });
}

const visitAll = async (page: import('@playwright/test').Page) => {
  await tap(page, 'Relay wall', 'The message slips');
  await stackSlips(page);
  await tap(page, 'Step back', 'Oru', 'Read the list Oru is holding', 'Leave them be', 'Leave the wall');
  await tap(page, 'The market', 'The door recorder', 'Read the paper strip', 'Step back', 'Leave the market');
  await tap(page, 'KAI’s hideout', 'The audio deck', 'Play it and listen behind the voice', 'Step back', 'Leave the hideout');
};

for (const cls of ['Auditor', 'Mediator', 'Splicer', 'Drifter']) {
  test(`a ${cls} can finish all three places without the ability`, async ({ page }) => {
    await toUndercurrent(page, cls);
    await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
    await visitAll(page);
    await expect(stage(page)).toHaveAttribute('data-stage', '4');
    expect((await saved(page)).flags['ability-used']).toBeUndefined();
  });
}

test('Chain of Custody works once, for the Auditor', async ({ page }) => {
  await toWall(page);
  await tap(page, 'The message slips');
  await stackSlips(page);
  await tap(page, 'Step back', 'Oru', 'Read the list Oru is holding', 'Say something else', /Chain of Custody/);
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('took one line out');
  await tap(page, 'Go on');
  await tap(page, 'Say something else');
  await expect(btn(page, /Chain of Custody/)).toHaveCount(0);
  await tap(page, 'Leave them be', 'Investigator');
  await expect(page.getByRole('region', { name: 'Ability' })).toContainText('Used.');
});

test('Strip Filter is the Splicer’s, and Word on the Deck the Drifter’s', async ({ page }) => {
  await toHideout(page, 'Splicer');
  await listen(page);
  await tap(page, 'The audio deck', /Strip Filter/);
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('added the alarm tone');
  await page.evaluate(() => localStorage.clear());
  await toMarket(page, 'Drifter');
  await tap(page, 'Dessa', /Word on the Deck/);
  await tap(page, 'Go on');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('shut on its own');
});

test('Common Ground reopens a talk KAI has ended, for one more try', async ({ page }) => {
  await loadDice(page, 2);
  await toHideout(page, 'Mediator');
  await listen(page);
  await tap(page, 'KAI', 'Challenge him', 'Step back', 'KAI', /Common Ground/, 'Say something else');
  await tap(page, /Ask him once more/, 'Roll');
  await page.getByTestId('dice').getByRole('button', { name: 'Continue' }).click();
  await tap(page, 'Step back', 'KAI');
  await expect(btn(page, /Common Ground|Ask him once more/)).toHaveCount(0);
  expect((await saved(page)).flags['kai-pulled']).toBeUndefined();
});

test('a Mediator who passes first time is never offered Common Ground', async ({ page }) => {
  await loadDice(page, 18);
  await toHideout(page, 'Mediator');
  await listen(page);
  await tap(page, 'KAI', /Ask him to pull the audio/, 'Roll');
  await page.getByTestId('dice').getByRole('button', { name: 'Continue' }).click();
  await tap(page, 'Step back', 'KAI');
  await expect(btn(page, /Common Ground/)).toHaveCount(0);
});
