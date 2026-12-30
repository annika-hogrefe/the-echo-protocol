import { expect, test, type Page } from '@playwright/test';
import { btn, firstPass, gatherThree, loadDice, newItems, rate, start, tap, toAccount, chooseAccount, finish } from './helpers';

const KEY = 'echo-protocol/save';
const tamper = async (page: Page, change: string) => {
  await page.evaluate(([key, body]) => {
    const s = JSON.parse(localStorage.getItem(key)!);
    new Function('s', body)(s);
    localStorage.setItem(key, JSON.stringify(s));
  }, [KEY, change]);
};

const damage: [string, string][] = [
  ['unknown evidence in a link', "s.board.links['ev.gone|claim.empty']='supports'"],
  ['unknown person', "s.board.collected=['ev.notice'];s.board.people=[{personId:'gone',evidenceId:'ev.notice',role:'held'}]"],
  ['unknown erratum', "s.board.errata=[{claimId:'gone',from:'likely',to:'unproven',promptedBy:'gone'}]"],
  ['unknown rating', "s.board.ratings['claim.empty']={rating:'sure',at:1}"],
  ['unknown node', "s.nodeId='gone'"],
  ['broken roll', "s.lastCheck={choiceId:'screen.scrub',rerolled:false,result:{spec:{},dice:[]}};s.nodeId='screen'"],
  ['roll with nowhere to show', "s.lastCheck={choiceId:'screen.scrub',rerolled:false,result:{spec:{attribute:'signal',dc:12,evidenceBonus:0,advantage:false},dice:[3],kept:3,modifier:1,total:4,success:false,natural:null}};s.nodeId=null"],
];
for (const [name, change] of damage) {
  test(`a save with ${name} is reported, not a blank screen`, async ({ page }) => {
    await start(page);
    await tamper(page, change);
    await page.reload();
    await expect(page.getByText('Your saved game can’t be read.')).toBeVisible();
    await expect(btn(page, 'New game')).toBeVisible();
  });
}

test('Continue after the save has gone says so and stays on the cover', async ({ page }) => {
  await start(page);
  await page.reload();
  await page.evaluate((key) => localStorage.setItem(key, '{'), KEY);
  await tap(page, 'Continue');
  await expect(page.getByText('Your saved game can’t be read.')).toBeVisible();
  await expect(btn(page, 'New game')).toBeVisible();
});

test('an unrolled check does not follow the player to another conversation', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/, 'The ECHO terminal', 'Go on');
  await expect(page.getByTestId('dice')).toHaveCount(0);
  await expect(btn(page, 'Ask what happened in the Outpost')).toBeVisible();
});

test('a placed item is still in its column when the board is reopened', async ({ page }) => {
  await start(page);
  await gatherThree(page);
  await tap(page, 'Evidence board', 'The transmission');
  await page.getByRole('group', { name: 'Link to: People were shut behind that door' }).getByRole('button', { name: 'Supports it' }).click();
  const column = page.getByRole('region', { name: 'Supports it' });
  await expect(column.getByRole('button', { name: 'The transmission' })).toBeVisible();
  await tap(page, 'The Atrium', 'Evidence board');
  await expect(column.getByRole('button', { name: 'The transmission' })).toBeVisible();
});

test('hearing the tag read out is enough for a later retreat to count', async ({ page }) => {
  await start(page);
  await gatherThree(page);
  await firstPass(page, ['The Outpost was empty', 'likely']);
  await newItems(page);
  await tap(page, 'Evidence board');
  await rate(page, 'The Outpost was empty', 'unproven');
  await expect(page.getByRole('status').getByText('Second Look earned')).toBeInViewport();
});

test('people appear in the picker only once met', async ({ page }) => {
  await start(page);
  await gatherThree(page);
  await tap(page, 'Evidence board', 'The transmission');
  await expect(page.getByLabel('Person', { exact: true }).locator('option')).toHaveText(['ECHO']);
});

test('a Second Look shows both rolls, even when the new one is worse', async ({ page }) => {
  await loadDice(page, 3);
  await start(page);
  await gatherThree(page);
  await firstPass(page, ['The Outpost was empty', 'likely']);
  await newItems(page);
  await tap(page, 'Evidence board');
  await rate(page, 'The Outpost was empty', 'unproven');
  await tap(page, 'The Atrium', 'The planter', /Ask them to tell you about Ilen/, 'Roll', 'Use a Second Look');
  await expect(page.getByTestId('dice')).toContainText('Second Look: the new roll was 3. Your first roll, 3, stands.');
});

test('focus stays somewhere useful as screens change', async ({ page }) => {
  const lost = () => page.evaluate(() => document.activeElement === document.body);
  await start(page);
  expect(await lost(), 'after Begin').toBe(false);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/);
  await expect(page.getByTestId('dice').getByRole('heading')).toBeFocused();
  await tap(page, 'Not now');
  expect(await lost(), 'after Not now').toBe(false);
  await tap(page, 'Step away from the screen');
  expect(await lost(), 'after leaving').toBe(false);
  await tap(page, 'Cover');
  expect(await lost(), 'on the cover').toBe(false);
  await tap(page, 'Continue');
  expect(await lost(), 'after Continue').toBe(false);
});

test('the chapter end only says what is true', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
  await loadDice(page, 15);
  await toAccount(page);
  await chooseAccount(page, 'frequency');
  await finish(page);
  await expect(page.getByText('No erratum was printed this chapter.', { exact: false })).toBeVisible();
  await expect(page.getByText('Your progress is saved')).toHaveCount(0);
});
