import { expect, test, type Page } from '@playwright/test';
import { btn, start, tap } from './helpers';

type Heard = { contexts: AudioContext[]; notes: number };
declare global { interface Window { heard: Heard } }

/** Watches the browser's sound engine without changing what it does. */
const listen = (page: Page) => page.addInitScript(() => {
  window.heard = { contexts: [], notes: 0 };
  const Real = window.AudioContext;
  window.AudioContext = class extends Real {
    constructor() { super(); window.heard.contexts.push(this); }
    createOscillator() { window.heard.notes += 1; return super.createOscillator(); }
  };
});
const heard = (page: Page) => page.evaluate(() => ({ made: window.heard.contexts.length, state: window.heard.contexts[0]?.state, notes: window.heard.notes }));
/** Seconds per cycle of everything still looping under a selector. */
const loops = (page: Page, selector: string) => page.locator(selector).evaluateAll((els) => els.flatMap((e) =>
  e.getAnimations().filter((a) => a.playState === 'running').map((a) => Number(a.effect!.getTiming().duration) / 1000)));

test('nothing sounds until the player does something, then music and clicks do', async ({ page }) => {
  await listen(page);
  await page.goto('./');
  expect((await heard(page)).made).toBe(0);
  await tap(page, 'New game');
  await expect.poll(async () => (await heard(page)).state).toBe('running');
  const before = (await heard(page)).notes;
  expect(before).toBeGreaterThanOrEqual(3);
  await page.getByRole('radio', { name: /Drifter/ }).check();
  await expect.poll(async () => (await heard(page)).notes).toBeGreaterThan(before);
});

test('sound can be turned off from the cover, and stays off', async ({ page }) => {
  await listen(page);
  await page.goto('./');
  await tap(page, 'Sound: on');
  await expect(btn(page, 'Sound: off')).toBeVisible();
  await expect.poll(async () => (await heard(page)).state ?? 'none').not.toBe('running');
  await page.reload();
  await tap(page, 'New game');
  expect((await heard(page)).made).toBe(0);
});

test('the sound switch is in the menu during play', async ({ page }) => {
  await listen(page);
  await start(page);
  await tap(page, 'Sound: on');
  await expect.poll(async () => (await heard(page)).state).toBe('suspended');
  await tap(page, 'Sound: off');
  await expect.poll(async () => (await heard(page)).state).toBe('running');
});

test('lamps and characters move slowly, and Steady signal stills them', async ({ page }) => {
  await start(page);
  for (const part of ['.scene-art .lamp', '.scene-art .alive']) {
    const seconds = await loops(page, part);
    expect(seconds.length, part).toBeGreaterThanOrEqual(3);
    for (const s of seconds) expect(s).toBeGreaterThanOrEqual(3);
  }
  await tap(page, 'Steady signal: off');
  for (const part of ['.scene-art .lamp', '.scene-art .alive']) expect(await loops(page, part), part).toEqual([]);
});

test('the title’s letters drift but still read as the title', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'The Echo Protocol' })).toBeVisible();
  expect((await loops(page, '.letters span span')).length).toBeGreaterThan(10);
});

test('reduced motion stills the title', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  expect(await loops(page, '.letters span span')).toEqual([]);
});
