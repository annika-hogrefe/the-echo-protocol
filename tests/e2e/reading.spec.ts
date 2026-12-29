import { expect, test, type Page } from '@playwright/test';
import { btn, start, tap } from './helpers';

const talk = (page: Page) => page.getByRole('region', { name: 'Conversation' });
const style = (page: Page, sel: string, prop: string) =>
  page.locator(sel).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test('a device that asks for less motion starts on Steady signal, and you can switch it off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  await tap(page, 'The planter');
  await expect(talk(page).locator('.typed .rest')).toHaveText('');
  await expect(btn(page, 'Steady signal: on')).toHaveAttribute('aria-pressed', 'true');
  await btn(page, 'Steady signal: on').click();
  // Now everything moves: the words write themselves and the view glides.
  await tap(page, 'Leave them to it', 'The ECHO terminal');
  await expect(talk(page).locator('.typed .rest')).not.toHaveText('');
  expect(await style(page, '.stage, .frame .scene-art', 'transition-duration')).not.toBe('0s');
});

for (const [w, h] of [[1590, 886], [390, 844]]) {
  test(`at ${w}x${h} the narrator and the speaker are set in the same size`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page);
    await tap(page, 'The planter');
    const narration = await style(page, '.talk .narration', 'font-size');
    await tap(page, 'Go on');
    expect(await style(page, '.talk .says', 'font-size')).toBe(narration);
  });
}

test('the speaking panel is solid enough that nothing behind it reads as part of it', async ({ page }) => {
  await start(page);
  await tap(page, 'The planter');
  const fill = await talk(page).evaluate((el) => getComputedStyle(el, '::before').backgroundColor);
  const alpha = Number(fill.match(/[\d.]+(?=\)$)/)![0]);
  expect(alpha).toBeGreaterThanOrEqual(.93);
  expect(alpha).toBeLessThan(1);
});

test('choosing an investigator sits in the middle of the window and explains each one', async ({ page }) => {
  await page.setViewportSize({ width: 1590, height: 886 });
  await page.goto('./');
  await tap(page, 'New game');
  const box = (await page.locator('.create').boundingBox())!;
  const top = (await page.getByRole('heading', { name: 'Who is looking?' }).boundingBox())!.y;
  const begin = (await btn(page, 'Begin').boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - 795)).toBeLessThan(10);
  expect(Math.abs(top - (886 - begin.y - begin.height))).toBeLessThan(60);
  expect(begin.y + begin.height).toBeLessThanOrEqual(886);
  for (const [who, best, worst] of [['Auditor', 'Logic', 'Presence'], ['Mediator', 'Empathy', 'Signal'], ['Splicer', 'Signal', 'Presence'], ['Drifter', 'Presence', 'Logic']]) {
    const card = page.locator('.role', { hasText: who });
    await expect(card).toContainText(`Strongest: ${best}`);
    await expect(card).toContainText(`Weakest: ${worst}`);
  }
  const key = page.getByRole('list', { name: 'What the five attributes do' });
  for (const line of ['Logic: spotting contradictions', 'Empathy: reading motives', 'Signal: working with technology', 'Presence: persuading people', 'Resolve: holding out against pressure'])
    await expect(key).toContainText(line);
});
