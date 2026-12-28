import { expect, test } from '@playwright/test';
import { askIlen, chooseAccount, finish, gatherThree, firstPass, loadDice, newItems, start, tap, toAccount, useKeyboard, type Account } from './helpers';

const errorsOf = (page: import('@playwright/test').Page) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
};

for (const cls of ['Auditor', 'Mediator', 'Splicer', 'Drifter']) {
  for (const account of ['harmony', 'frequency', 'witnesses'] as Account[]) {
    test(`${cls} opening ${account} finishes the chapter`, async ({ page }) => {
      const errors = errorsOf(page);
      await loadDice(page, cls === 'Mediator' || cls === 'Splicer' ? 2 : 19);
      await toAccount(page, cls);
      await chooseAccount(page, account);
      await expect(page.locator('[data-lens]').first()).toHaveAttribute('data-lens', account);
      await finish(page);
      expect(errors).toEqual([]);
    });
  }
}

for (const account of ['harmony', 'frequency', 'witnesses'] as Account[]) {
  test(`opening ${account} can be finished by keyboard alone`, async ({ page }) => {
    useKeyboard(page);
    await toAccount(page, 'Auditor');
    await chooseAccount(page, account);
    await finish(page);
  });
}

test('an untouched board still finishes the chapter', async ({ page }) => {
  await start(page);
  await gatherThree(page);
  await firstPass(page);
  await newItems(page);
  await askIlen(page);
  await chooseAccount(page, 'witnesses');
  await finish(page);
  await expect(page.getByText('No erratum was printed')).toBeVisible();
});

test('plays by keyboard alone', async ({ page }) => {
  await loadDice(page, 15);
  await page.goto('./');
  const press = async (name: string | RegExp) => {
    const target = page.getByRole('button', { name, exact: typeof name === 'string' });
    const on = page.getByRole('button', { name: 'Go on', exact: true });
    while (!(await target.isVisible()) && await on.isVisible()) { await on.focus(); await page.keyboard.press('Enter'); }
    await target.focus();
    await page.keyboard.press('Enter');
  };
  await press('New game');
  await page.getByLabel('Your name').fill('Rin');
  await page.getByRole('radio', { name: /Drifter/ }).focus();
  await page.keyboard.press('Space');
  for (const name of ['Begin', 'The viewscreen', 'Keep a copy of the transmission', 'Look again',
    /frame by frame/, 'Roll', 'Continue', 'Step back', 'Save the copy a resident is passing around',
    'Back to the screen', 'Step away from the screen', 'The ECHO terminal', 'Ask what happened in the Outpost',
    'Ask something else', 'Leave the terminal', 'Evidence board', 'Done for now']) await press(name);
  await expect(page.getByRole('button', { name: 'The planter', exact: true })).toBeVisible();
});

test('two front pages show both headlines without marking either correct', async ({ page }) => {
  await loadDice(page, 15);
  await toAccount(page);
  await chooseAccount(page, 'frequency');
  await finish(page);
  await expect(page.getByRole('heading', { name: 'A door closes. You can’t yet say why.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'THEY SHUT THE DOOR ON THEM' })).toBeVisible();
  await expect(page.getByText('What it left out')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'What changed your reading' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/\b(correct|incorrect|wrong|true version|false)\b/i);
  await tap(page, 'The Atrium');
});

test('the first front page keeps its own layout after the lens changes', async ({ page }) => {
  await loadDice(page, 15);
  await toAccount(page);
  await chooseAccount(page, 'harmony');
  await finish(page);
  const align = (sheet: string) => page.locator(`${sheet} .headline`).evaluate((e) => getComputedStyle(e).textAlign);
  expect(await align('.sheet-second')).toBe('center');
  expect(['left', 'start']).toContain(await align('.sheet-first'));
});
