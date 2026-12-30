import { newGame } from '../../src/state/reducer';
import { expect, type Locator, type Page } from '@playwright/test';

export type Account = 'harmony' | 'frequency' | 'witnesses';
export const accounts: Record<Account, string> = {
  harmony: 'ECHO’s public bulletin',
  frequency: 'The unsigned relay message',
  witnesses: 'A request to the Witness archive',
};

export const btn = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' });
const byKeyboard = new WeakSet<Page>();
export const useKeyboard = (page: Page) => byKeyboard.add(page);
export async function activate(page: Page, target: Locator) {
  if (!byKeyboard.has(page)) return target.click();
  await target.focus();
  await page.keyboard.press('Enter');
}
/** Presses each button in turn, first reading on through the conversation if it isn't up yet. */
export const tap = (page: Page, ...names: (string | RegExp)[]) =>
  names.reduce<Promise<void>>((p, n) => p.then(async () => {
    const target = btn(page, n);
    const on = btn(page, 'Go on');
    while (n !== 'Go on' && !(await target.isVisible()) && await on.isVisible()) await activate(page, on);
    await activate(page, target);
  }), Promise.resolve());

/** Every d20 shows the same face. */
export const loadDice = (page: Page, face: number) =>
  page.addInitScript((v) => { Math.random = () => v; }, (face - 1) / 20);

export async function start(page: Page, cls = 'Auditor') {
  await page.goto('./');
  await tap(page, 'New game');
  await page.getByLabel('Your name').fill('Rin');
  await page.getByRole('radio', { name: new RegExp(cls) }).check();
  await tap(page, 'Begin');
}

export async function gatherThree(page: Page) {
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again',
    'Save the copy a resident is passing around', 'Back to the screen', 'Step away from the screen',
    'The ECHO terminal', 'Ask what happened in the Outpost', 'Ask something else', 'Leave the terminal');
}

/** The board shows one claim at a time. */
export const showClaim = (page: Page, claim: string) => activate(page, btn(page, new RegExp(`^${claim}`)));
export const rate = async (page: Page, claim: string, rating: string) => {
  await showClaim(page, claim);
  await activate(page, page.getByRole('group', { name: claim, exact: true }).getByRole('button', { name: rating, exact: true }));
};

export async function firstPass(page: Page, rating?: [string, string]) {
  await tap(page, 'Evidence board');
  if (rating) await rate(page, ...rating);
  await tap(page, 'Done for now');
}

export async function newItems(page: Page) {
  await tap(page, 'The ECHO terminal', 'Request the maintenance record for Door 7', 'Ask something else', 'Leave the terminal',
    'The planter', 'Ask who the plants belong to', 'Stay a moment', 'Leave them to it');
}

export async function askIlen(page: Page) {
  await tap(page, 'The planter', /Ask them to tell you about Ilen/, 'Roll', 'Continue', /Write it down|Leave them be/);
}

export async function chooseAccount(page: Page, a: Account) {
  await tap(page, 'Open an account', accounts[a], 'Look up at the Atrium');
}

export async function finish(page: Page) {
  await tap(page, 'The viewscreen', /Accept that the door|Remember the name|Note the missing/, 'See your two front pages');
  await expect(page.getByRole('heading', { name: 'Two front pages' })).toBeVisible();
}

export async function toAccount(page: Page, cls = 'Auditor') {
  await start(page, cls);
  await gatherThree(page);
  await firstPass(page, ['The Outpost was empty', 'likely']);
  await newItems(page);
  await askIlen(page);
}

export async function toUndercurrent(page: Page, cls = 'Auditor') {
  await toAccount(page, cls);
  await chooseAccount(page, 'harmony');
  await finish(page);
  await tap(page, 'Go down to the Undercurrent');
}

export async function toMarket(page: Page, cls = 'Auditor') {
  await toUndercurrent(page, cls);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around', 'The market');
}

export async function toWall(page: Page, cls = 'Auditor') {
  await toUndercurrent(page, cls);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around', 'Relay wall');
}

/** Slips 2 and 5 quote the bulletin; the rest are copies of the post. */
export async function stackSlips(page: Page, wrong: number[] = []) {
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const right = (n === 2 || n === 5) !== wrong.includes(n);
    await activate(page, page.getByRole('group', { name: `Slip ${n}`, exact: true })
      .getByRole('button', { name: right ? 'Right stack' : 'Left stack', exact: true }));
  }
}

export async function toHideout(page: Page, cls = 'Auditor') {
  await toUndercurrent(page, cls);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around', 'KAI’s hideout');
}

/** A save already standing at the door, so a test need not walk all three places first. */
export async function loadDoor(page: Page, { held = [] as string[], collected = ['ev.relayPost', 'ev.bulletin', 'ev.strip', 'ev.slip', 'ev.list', 'ev.tamAccount'], flags = (held.includes('hideout') ? { 'kai-pulled': true } : {}) as Record<string, true> } = {}) {
  const state = {
    ...newGame('Rin', 'auditor'), chapter: 2, place: 'door', flags: { 'chapter1-done': true, ...flags },
    board: { ...newGame('Rin', 'auditor').board, collected },
    rumour: { done: ['wall', 'market', 'hideout'], intervened: held, counted: ['wall', 'market', 'hideout'], held, atDoor: true },
    notice: { source: null, headings: {}, pins: {}, posted: [], names: 'none', look: null, result: null },
  };
  await page.goto('./');
  await page.evaluate((s) => localStorage.setItem('echo-protocol/save', s), JSON.stringify(state));
  await page.reload();
  await tap(page, 'Continue');
}

export const STATEMENTS = ['Door 12 closed by itself', 'No alarm sounded', 'Tonight they will seal us in',
  'They mean to use it on us', 'No pressure or air alarm is active', 'Seals close only on alarm'];
export const statement = (page: Page, text: string) => page.getByRole('group', { name: text, exact: true });
export async function sortAll(page: Page, heading = 'Unknown') {
  for (const text of STATEMENTS) await statement(page, text).getByRole('radio', { name: heading, exact: true }).check();
}
export const unsure = (page: Page) => page.getByRole('checkbox', { name: /does not show why/ });
