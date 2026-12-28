import { expect, test, type Page } from '@playwright/test';
import { btn, start, tap } from './helpers';

const tray = (page: Page) => page.getByRole('region', { name: 'Evidence held' });
const keep = async (page: Page) => tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again');

for (const [w, h] of [[1280, 720], [1280, 800], [1920, 1080]]) {
  test(`the art fills a ${w}x${h} window and the words lie over it`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    await tap(page, 'The ECHO terminal');
    const art = (await page.locator('.scene-art').boundingBox())!;
    expect(art.x).toBeLessThanOrEqual(0);
    expect(art.width).toBeGreaterThanOrEqual(w);
    expect(art.y).toBeLessThanOrEqual(0);
    // Raised a little so the characters clear the words; the band covers the rest.
    expect(art.y + art.height).toBeGreaterThanOrEqual(h * 0.85);
    const talk = (await page.locator('.band').boundingBox())!;
    expect(talk.y).toBeLessThan(art.y + art.height);
    expect(talk.y + talk.height).toBeLessThanOrEqual(h + 1);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(h);
  });
}

test('each passage is typed out, then replaced by the next', async ({ page }) => {
  await start(page);
  await btn(page, 'The ECHO terminal').click();
  const talk = page.getByRole('region', { name: 'Conversation' });
  const hidden = talk.locator('.typed .rest');
  expect((await hidden.textContent())!.length).toBeGreaterThan(0);
  await expect(btn(page, 'Ask what happened in the Outpost')).toHaveCount(0);
  await expect(hidden).toHaveText('', { timeout: 10_000 });
  await expect(talk).toContainText('A public ECHO terminal');
  await btn(page, 'Go on').click();
  await expect(talk).not.toContainText('A public ECHO terminal');
  await expect(talk).toContainText('Welcome to NOVA-9');
  await expect(btn(page, 'Ask what happened in the Outpost')).toBeVisible();
});

test('a click on the words finishes them at once', async ({ page }) => {
  await start(page);
  await btn(page, 'The ECHO terminal').click();
  await page.locator('.typed').click();
  await expect(page.locator('.typed .rest')).toHaveText('', { timeout: 100 });
});

for (const calm of ['reduced motion', 'Steady signal']) {
  test(`${calm} shows the words at once`, async ({ page }) => {
    if (calm === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    await start(page);
    if (calm === 'Steady signal') await btn(page, 'Steady signal: off').click();
    await btn(page, 'The ECHO terminal').click();
    await expect(page.locator('.typed .rest')).toHaveText('', { timeout: 100 });
  });
}

test('evidence fills the slots as it is found, and a filled slot opens the board', async ({ page }) => {
  await start(page);
  await expect(tray(page).getByRole('button')).toHaveCount(0);
  await expect(tray(page).getByText('Empty')).toHaveCount(4);
  await keep(page);
  await expect(tray(page).getByText('Empty')).toHaveCount(3);
  await tray(page).getByRole('button', { name: /The transmission/ }).click();
  await expect(page.getByRole('heading', { name: 'Evidence board', level: 1 })).toBeVisible();
});

test('the slots wait while a roll is on screen', async ({ page }) => {
  await start(page);
  await keep(page);
  await tap(page, /frame by frame/, 'Roll');
  await expect(tray(page).getByRole('button')).toBeDisabled();
});

test('number keys choose, but only from inside the conversation', async ({ page }) => {
  await start(page);
  await tap(page, 'The ECHO terminal');
  await tap(page, 'Go on');
  const ask = btn(page, 'Ask what happened in the Outpost');
  await expect(ask).toHaveAttribute('aria-keyshortcuts', '1');
  await btn(page, 'Steady signal: off').focus();
  await page.keyboard.press('1');
  await expect(ask).toBeVisible();
  await ask.focus();
  await page.keyboard.press('2');
  await expect(page.getByRole('region', { name: 'Conversation' })).toHaveCount(0);
});

test('the place you are talking to is marked', async ({ page }) => {
  await start(page);
  await tap(page, 'The ECHO terminal');
  await expect(btn(page, 'The ECHO terminal')).toHaveAttribute('aria-current', 'true');
  await expect(btn(page, 'The planter')).not.toHaveAttribute('aria-current', 'true');
});

for (const height of [720, 800]) {
  test(`on a 1280x${height} laptop, the replies are on screen without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await start(page);
    await tap(page, 'The ECHO terminal', 'Go on');
    for (const name of ['Ask what happened in the Outpost', 'Leave the terminal'])
      await expect(btn(page, name)).toBeInViewport({ ratio: 1 });
  });
}

test('the speaker stands in a round halo, not a square box', async ({ page }) => {
  await start(page);
  await tap(page, 'The ECHO terminal');
  const style = await page.locator('.speaker .figure').evaluate((el) => {
    const s = getComputedStyle(el);
    return { fill: s.backgroundColor, image: s.backgroundImage };
  });
  expect(style.fill).toBe('rgba(0, 0, 0, 0)');
  expect(style.image).toMatch(/radial-gradient\(closest-side.*rgba\(0, 0, 0, 0\) 100%\)/);
});

test('scene labels stay clear of each other and of the words', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  await tap(page, 'The ECHO terminal', 'Go on');
  const band = (await page.locator('.band').boundingBox())!;
  const boxes = await page.locator('.hotspot .name, .tray, .atrium .page-head, .system button').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON()));
  for (const a of boxes) expect(a.bottom).toBeLessThanOrEqual(band.y + 40);
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1))
    expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
});

test('the recording’s captions leave most of a laptop screen to the art', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  await tap(page, 'The viewscreen', 'Keep a copy of the transmission');
  await expect(btn(page, 'Look again')).toBeInViewport({ ratio: 1 });
  expect((await page.locator('.band').boundingBox())!.height).toBeLessThanOrEqual(720 * 0.45);
});
