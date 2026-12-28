import { expect, test } from '@playwright/test';
import { btn, chooseAccount, firstPass, gatherThree, loadDice, newItems, rate, start, tap, toAccount, type Account } from './helpers';

test('creating a character: empty name explains itself, abilities have no button', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText(/This story involves/)).toBeVisible();
  await tap(page, 'New game', 'Begin');
  await expect(page.getByText('Enter a name to begin.')).toBeVisible();
  await expect(page.getByText(/from Chapter 2/).first()).toBeVisible();
});

test('continue restores the game', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission');
  await page.reload();
  await tap(page, 'Continue');
  await expect(btn(page, 'Evidence board')).toBeVisible();
});

test('a damaged save offers a new game', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('echo-protocol/save', '{'));
  await page.goto('./');
  await expect(page.getByText('Your saved game can’t be read.')).toBeVisible();
  await expect(btn(page, 'New game')).toBeVisible();
});

test('blocked storage says progress is not saved and play goes on', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
  await start(page);
  await expect(page.getByText(/Progress is not being saved/)).toBeVisible();
  await tap(page, 'The viewscreen');
});

test('shows the odds, rolls once on a double click and keeps the roll on reload', async ({ page }) => {
  await loadDice(page, 7);
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/);
  await expect(page.getByTestId('dice')).toContainText('Signal 12');
  await expect(page.getByTestId('dice')).toContainText('+1');
  await btn(page, 'Roll').dblclick();
  await expect(page.getByTestId('dice')).toContainText('7 + 1 = 8');
  await expect(btn(page, 'Use a Second Look')).toHaveCount(0);
  await page.reload();
  await tap(page, 'Continue');
  await expect(page.getByTestId('dice')).toContainText('7 + 1 = 8');
  await tap(page, 'Continue');
  await expect(page.getByText('The frames blur into each other.', { exact: false })).toBeVisible();
});

test('success reads differently from failure', async ({ page }) => {
  await loadDice(page, 18);
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again', /frame by frame/, 'Roll', 'Continue');
  await expect(page.getByText('the timecode runs cleanly', { exact: false })).toBeVisible();
});

test('a double click on a choice does not choose twice', async ({ page }) => {
  await start(page);
  await tap(page, 'The viewscreen');
  await btn(page, 'Keep a copy of the transmission').dblclick();
  await expect(btn(page, 'Look again')).toBeVisible();
});

test('a retreat after new evidence prints an erratum and earns a Second Look', async ({ page }) => {
  await loadDice(page, 3);
  await start(page);
  await gatherThree(page);
  await firstPass(page, ['The Outpost was empty', 'likely']);
  await newItems(page);
  await tap(page, 'Evidence board', 'Planter tag');
  await rate(page, 'The Outpost was empty', 'unproven');
  await expect(page.getByText('Second Look earned')).toBeVisible();
  await expect(page.getByText('Origin: Atrium hydroponics')).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/\b(correct|incorrect|wrong)\b/i);
  await tap(page, 'The Atrium', 'The planter', /Ask them to tell you about Ilen/, 'Roll', 'Use a Second Look');
  await expect(btn(page, 'Use a Second Look')).toHaveCount(0);
  await tap(page, 'Continue', /Write it down|Leave them be/, 'Errata (1)');
  await expect(page.getByRole('heading', { name: 'Erratum' })).toBeVisible();
});

test('linking, connecting a person and advantage from two origins', async ({ page }) => {
  await start(page);
  await gatherThree(page);
  await firstPass(page);
  await newItems(page);
  const link = async (title: string) => {
    await tap(page, title);
    await page.getByRole('group', { name: 'Link to: People were shut behind that door' }).getByRole('button', { name: 'supports', exact: true }).click();
  };
  await tap(page, 'Evidence board');
  await link('The transmission');
  await link('Planter tag');
  await page.getByLabel('Person', { exact: true }).selectOption({ label: 'Juno Marr' });
  await tap(page, 'held');
  await expect(page.getByText('Juno Marr held it')).toBeVisible();
  await tap(page, 'The Atrium', 'The planter', /Ask them to tell you about Ilen/);
  await expect(page.getByTestId('dice')).toContainText('Advantage');
  await expect(page.getByTestId('dice')).toContainText('+2 from your board');
});

test('speech and controls are the same in every lens; the page is not', async ({ page }) => {
  const seen: { says: string; dice: string; heading: string }[] = [];
  for (const account of ['harmony', 'frequency', 'witnesses'] as Account[]) {
    await page.goto('./');
    await page.evaluate(() => localStorage.clear());
    await start(page);
    await gatherThree(page);
    await firstPass(page);
    await newItems(page);
    await tap(page, 'The planter', /Ask them to tell you about Ilen/, 'Roll', 'Continue', /Write it down|Leave them be/);
    await chooseAccount(page, account);
    const spine = await page.getByRole('navigation').evaluate((e) => {
      const s = getComputedStyle(e); return `${s.backgroundColor} ${s.color}`;
    });
    await tap(page, 'The planter', 'Go on');
    seen.push({ says: await page.locator('.says').innerText(), dice: spine, heading: await page.locator('h1').innerText() });
  }
  expect(new Set(seen.map((s) => s.says)).size).toBe(1);
  expect(new Set(seen.map((s) => s.dice)).size).toBe(1);
  expect(new Set(seen.map((s) => s.heading)).size).toBe(3);
});

for (const mode of ['steady signal', 'reduced motion']) {
  test(`${mode} removes movement and keeps the clue and tell`, async ({ page }) => {
    if (mode === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    await loadDice(page, 15);
    await toAccount(page);
    await chooseAccount(page, 'frequency');
    if (mode === 'steady signal') await tap(page, 'Steady signal: off');
    await tap(page, 'The viewscreen');
    await expect(page.getByText('Ilen Saar was in there', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('relay 03:12:04 / relay 03:12:04')).toBeVisible();
    const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(moving).toBe(0);
  });
}
