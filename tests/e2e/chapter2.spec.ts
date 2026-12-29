import { expect, test } from '@playwright/test';
import { activate, btn, stackSlips, tap, toMarket, toUndercurrent, toWall, useKeyboard, loadDice, toHideout, loadDoor, sortAll, statement, unsure } from './helpers';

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
  test(`a ${cls} can play the chapter from the lift to SOL, with no placeholder left`, async ({ page }) => {
    const none = () => expect(page.getByText('PLACEHOLDER')).toHaveCount(0);
    await toUndercurrent(page, cls);
    await expect(page.getByRole('img', { name: /The lift/ })).toBeVisible();
    await none();
    await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
    await none();
    await visitAll(page);
    await tap(page, 'Go to Door 12');
    await none();
    await sortAll(page);
    await unsure(page).check();
    await post(page).click();
    await expect(page.getByText('Chapter 3 is still being made.')).toBeVisible();
    await none();
  });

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

const post = (page: import('@playwright/test').Page) => btn(page, 'Post the notice');

test('Door 12 opens only after all three places are left, and closes the others', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  await expect(btn(page, 'Go to Door 12')).toHaveCount(0);
  await visitAll(page);
  await expect(page.getByText('Once you go, the other places are closed to you.')).toBeVisible();
  await tap(page, 'Go to Door 12');
  await expect(page.getByRole('heading', { name: 'Door 12', level: 1 })).toBeVisible();
  for (const name of ['The market', 'Relay wall', 'KAI’s hideout']) await expect(btn(page, name)).toHaveCount(0);
  await tap(page, 'Evidence board', 'The Undercurrent');
  await expect(page.getByRole('heading', { name: 'Door 12', level: 1 })).toBeVisible();
});

test('the notice can be posted only once it is sorted, pinned and written', async ({ page }) => {
  await loadDoor(page);
  await expect(post(page)).toHaveCount(0);
  await expect(page.getByText('Choose at least one statement to post.')).toBeVisible();
  await sortAll(page);
  await statement(page, 'Door 12 closed by itself').getByRole('radio', { name: 'Confirmed' }).check();
  await unsure(page).check();
  await expect(post(page)).toHaveCount(0);
  await statement(page, 'Door 12 closed by itself').getByRole('checkbox', { name: 'The relay post' }).check();
  await expect(statement(page, 'Door 12 closed by itself')).toContainText('Origins pinned: 1');
  await expect(page.getByRole('main')).not.toContainText(/correct|wrong|overreach|stands/i);
  await expect(post(page)).toBeVisible();
});

test('saying the evidence is not enough can be posted on its own', async ({ page }) => {
  await loadDoor(page);
  await sortAll(page);
  await unsure(page).check();
  await post(page).click();
  await expect(page.getByRole('region', { name: 'Your notice' })).toContainText('does not show why the door shut');
  expect((await saved(page)).notice.result).not.toBeNull();
});

test('the third source can be any item held, and changing it drops its pins', async ({ page }) => {
  await loadDoor(page);
  const source = page.getByRole('group', { name: 'Choose a third source' });
  await expect(source.getByRole('radio')).toHaveCount(4);
  await source.getByRole('radio', { name: 'Recorder strip' }).check();
  const first = statement(page, 'Door 12 closed by itself');
  await first.getByRole('checkbox', { name: 'Recorder strip' }).check();
  await first.getByRole('checkbox', { name: 'The relay post' }).check();
  await expect(first).toContainText('Origins pinned: 2');
  await source.getByRole('radio', { name: 'Tam’s account' }).check();
  await expect(first).toContainText('Origins pinned: 1');
  await first.getByRole('checkbox', { name: 'Tam’s account' }).check();
  await expect(first).toContainText('Origins pinned: 1');
});

test('a reload keeps the notice as you left it', async ({ page }) => {
  await loadDoor(page);
  await page.getByRole('radio', { name: 'Maintenance slip' }).first().check();
  await statement(page, 'No alarm sounded').getByRole('radio', { name: 'Confirmed' }).check();
  await statement(page, 'No alarm sounded').getByRole('checkbox', { name: 'Maintenance slip' }).check();
  await unsure(page).check();
  await page.reload();
  await tap(page, 'Continue');
  await expect(statement(page, 'No alarm sounded').getByRole('radio', { name: 'Confirmed' })).toBeChecked();
  await expect(statement(page, 'No alarm sounded').getByRole('checkbox', { name: 'Maintenance slip' })).toBeChecked();
  await expect(unsure(page)).toBeChecked();
  await expect(btn(page, 'The market')).toHaveCount(0);
});

test('the notice works by keyboard on a phone, without losing focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadDoor(page);
  const radio = statement(page, 'Door 12 closed by itself').getByRole('radio', { name: 'Unknown' });
  await radio.focus();
  await page.keyboard.press('Space');
  await expect(radio).toBeChecked();
  await expect(radio).toBeFocused();
  const box = unsure(page);
  await box.focus();
  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
  await expect(box).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('one document can be read through one other view, once', async ({ page }) => {
  await loadDoor(page);
  const look = page.getByRole('region', { name: 'Look again' });
  await look.getByRole('radio', { name: 'Bulletin 2489-131' }).check();
  await look.getByRole('radio', { name: 'Witnesses' }).check();
  await look.getByRole('button', { name: 'Read it that way' }).click();
  await expect(look).toContainText('2489-130: [not found]');
  await expect(look).toContainText('No pressure or air alarm is active.');
  await expect(look.locator('.readings')).toBeFocused();
  await expect(look.getByRole('button')).toHaveCount(0);
  await page.reload();
  await tap(page, 'Continue');
  await expect(look).toContainText('2489-130: [not found]');
});

test('the notice screen does not borrow the warning colour', async ({ page }) => {
  await loadDoor(page);
  const warn = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.color = 'var(--warn)';
    return getComputedStyle(probe).color;
  });
  for (const el of [page.getByRole('radio').first().locator('..'), page.locator('legend').first()]) {
    expect(await el.evaluate((n) => getComputedStyle(n).color)).not.toBe(warn);
  }
});

test('a crowd stands at the door and can be seen', async ({ page }) => {
  await loadDoor(page);
  const heads = page.locator('[data-layer="crowd"] circle');
  expect(await heads.count()).toBeGreaterThan(4);
  expect(await heads.first().evaluate((n) => getComputedStyle(n).fill)).not.toBe('none');
});

const after = (page: import('@playwright/test').Page) => page.getByRole('region', { name: 'What happened' });
const sorted = (page: import('@playwright/test').Page, heading: string, text = 'Door 12 closed by itself') =>
  statement(page, text).getByRole('radio', { name: heading, exact: true }).check();
const include = (page: import('@playwright/test').Page, text: string) =>
  page.getByRole('group', { name: 'Write the notice' }).getByRole('checkbox', { name: new RegExp(`^${text}`) }).check();

async function confirmClosed(page: import('@playwright/test').Page, pin: string) {
  await sortAll(page);
  await page.getByRole('group', { name: 'Choose a third source' }).getByRole('radio', { name: 'Recorder strip' }).check();
  await sorted(page, 'Confirmed');
  await statement(page, 'Door 12 closed by itself').getByRole('checkbox', { name: pin }).check();
  await include(page, 'Door 12 closed by itself');
}

test('a notice that stands, after two places were calmed, leaves an uneasy quiet', async ({ page }) => {
  await loadDoor(page, { held: ['market', 'hideout'] });
  await confirmClosed(page, 'Recorder strip');
  await expect(page.getByText(/than your pins/)).toHaveCount(0);
  await post(page).click();
  await expect(after(page)).toContainText('go back to what they were doing');
  await expect(after(page)).toBeFocused();
  await expect(after(page)).not.toContainText(/pins could carry|shouted off|one name|learn/);
});

test('a definite claim resting on the post alone is named only afterwards', async ({ page }) => {
  await loadDoor(page, { held: ['market'] });
  await confirmClosed(page, 'The relay post');
  await expect(page.getByRole('main')).not.toContainText('your pins could carry');
  await post(page).click();
  await expect(after(page)).toContainText('The stalls stay shut');
  await expect(after(page)).toContainText('more certainty than your pins could carry');
  await expect(after(page).getByRole('listitem')).toHaveText('Confirmed: Door 12 closed by itself');
});

test('saying you do not know, with a crowd at its height, ends in a rush and no falsehood', async ({ page }) => {
  await loadDoor(page);
  await sortAll(page);
  await unsure(page).check();
  await post(page).click();
  await expect(after(page)).toContainText('rushes the door');
  await expect(after(page)).toContainText('nothing you wrote is untrue');
  await expect(page.getByRole('main')).not.toContainText(/killed|dies|dead/i);
});

test('calling the post contradicted gets Tam shouted down', async ({ page }) => {
  await loadDoor(page);
  await sortAll(page);
  await sorted(page, 'Contradicted');
  await statement(page, 'Door 12 closed by itself').getByRole('checkbox', { name: 'Bulletin 2489-131' }).check();
  await include(page, 'Door 12 closed by itself');
  await post(page).click();
  await expect(after(page)).toContainText('Tam is shouted off');
});

test('one name brings Oru to tell you the other; the whole list does not', async ({ page }) => {
  await loadDoor(page);
  await sortAll(page);
  await unsure(page).check();
  await page.getByRole('radio', { name: 'Print Ilen’s name only' }).check();
  await post(page).click();
  await expect(after(page)).toContainText('Tovi');
  await loadDoor(page);
  await sortAll(page);
  await unsure(page).check();
  await page.getByRole('radio', { name: 'Print the whole list' }).check();
  await post(page).click();
  await expect(after(page)).toContainText('from a door');
  await expect(after(page)).not.toContainText('Tovi');
});

test('the chapter ends on SOL, keeps the board open and says what is not made yet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadDoor(page);
  await sortAll(page);
  await unsure(page).check();
  await post(page).click();
  await expect(page.getByText('Would you like to see what they were copied from?')).toBeVisible();
  await expect(page.getByText('Chapter 3 is still being made.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.reload();
  await tap(page, 'Continue');
  await expect(after(page)).toContainText('rushes the door');
  await tap(page, 'Open the evidence board');
  await expect(page.getByRole('group', { name: 'People will be sealed in tonight', exact: true })).toBeVisible();
});

test('KAI’s paused message is on screen before anyone asks about it', async ({ page }) => {
  await toHideout(page);
  await tap(page, 'KAI');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('voice message sits paused');
});

for (const [held, said, not] of [
  [['hideout', 'market'], ['Nobody at the door has the recording to play', 'still has its goods'], ['plays the recording', 'being emptied']],
  [[], ['plays the recording', 'being emptied'], ['has the recording to play', 'still has its goods']],
] as const) {
  test(`the door shows what your help did (${held.length ? 'helped' : 'no help'})`, async ({ page }) => {
    await loadDoor(page, { held: [...held] });
    for (const text of said) await expect(page.getByRole('main')).toContainText(text);
    for (const text of not) await expect(page.getByRole('main')).not.toContainText(text);
  });
}

test('once KAI has pulled the audio, nobody talks as if it is still going round', async ({ page }) => {
  await loadDice(page, 18);
  await toHideout(page);
  await listen(page);
  await tap(page, 'KAI', /Ask him to pull the audio/, 'Roll');
  await page.getByTestId('dice').getByRole('button', { name: 'Continue' }).click();
  await tap(page, 'Step back', 'Leave the hideout');
  await expect(page.getByRole('region', { name: /The rumour/ })).toContainText('The recording is gone from it.');
  await expect(page.getByRole('main')).not.toContainText('with a recording attached');
  await tap(page, 'The market', 'Tam');
  await tap(page, 'Go on');
  await expect(page.getByRole('region', { name: 'Conversation' })).toContainText('That’s been taken down');
});
