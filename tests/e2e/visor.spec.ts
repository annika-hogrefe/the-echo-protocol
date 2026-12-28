import { expect, test, type Page } from '@playwright/test';
import { btn, start, tap } from './helpers';

const tray = (page: Page) => page.getByRole('region', { name: 'Evidence held' });
const keep = async (page: Page) => tap(page, 'The viewscreen', 'Keep a copy of the transmission', 'Look again');

test('the conversation sits under the art, not beside it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await start(page);
  await tap(page, 'The ECHO terminal');
  const art = (await page.locator('.scene-art').boundingBox())!;
  const talk = (await page.getByRole('region', { name: 'Conversation' }).boundingBox())!;
  expect(talk.y).toBeGreaterThanOrEqual(art.y + art.height - 1);
  expect(Math.abs((talk.x + talk.width / 2) - (art.x + art.width / 2))).toBeLessThan(4);
});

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
    await tap(page, 'The ECHO terminal');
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

test('scene labels stay small and apart while someone is speaking', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await start(page);
  await tap(page, 'The ECHO terminal');
  const art = (await page.locator('.scene-art').boundingBox())!;
  const boxes = await page.locator('.hotspot').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON()));
  for (const a of boxes) expect(a.height / art.height).toBeLessThan(0.13);
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1))
    expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
});
