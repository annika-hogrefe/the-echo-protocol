import { expect, test, type Page } from '@playwright/test';
import { chooseAccount, firstPass, gatherThree, loadDice, newItems, askIlen, start, tap, type Account } from './helpers';

const sizes = [{ width: 1280, height: 720 }, { width: 1366, height: 768 }, { width: 1440, height: 900 }, { width: 390, height: 844 }];

/** Visible faults: sideways scroll, small text, low contrast, overlapping evidence. */
const faults = (page: Page) => page.evaluate(async () => {
  await Promise.all(document.getAnimations().map((a) => a.finished));
  const out: string[] = [];
  if (document.documentElement.scrollWidth > window.innerWidth) out.push(`sideways scroll ${document.documentElement.scrollWidth}`);
  const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
  const lum = (c: number[]) => {
    const [r, g, b] = c.slice(0, 3).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const el of document.querySelectorAll<HTMLElement>('body *')) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join('');
    if (!text || !el.offsetParent || el.closest('option, select, .sr-only, :disabled')) continue;
    const s = getComputedStyle(el);
    const size = parseFloat(s.fontSize);
    if (size < 14) out.push(`small text ${size}: ${text.slice(0, 30)}`);
    let node: HTMLElement | null = el;
    let bg = [13, 14, 18];
    while (node) {
      const c = rgb(getComputedStyle(node).backgroundColor);
      if (c.length === 3 || c[3] === 1) { bg = c; break; }
      node = node.parentElement;
    }
    const [a, b] = [lum(rgb(s.color)), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const large = size >= 24 || (size >= 18.6 && Number(s.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) out.push(`contrast ${ratio.toFixed(2)}: ${text.slice(0, 30)}`);
  }
  const cards = [...document.querySelectorAll('.card')].map((c) => c.getBoundingClientRect());
  cards.forEach((a, i) => cards.slice(i + 1).forEach((b) => {
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) out.push('evidence cards overlap');
  }));
  return out;
});

for (const size of sizes) {
  test(`cover, atrium, dice and board hold up at ${size.width}x${size.height}`, async ({ page }, info) => {
    await page.setViewportSize(size);
    const check = async (name: string) => {
      await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true, animations: 'disabled' });
      expect(await faults(page), name).toEqual([]);
    };
    await page.goto('./');
    await check('cover');
    await tap(page, 'New game');
    await check('character');
    await start(page);
    await check('atrium');
    await gatherThree(page);
    await tap(page, 'The viewscreen', /frame by frame/);
    await check('dice');
    await tap(page, 'Not now', 'Step away from the screen');
    await firstPass(page, ['The Outpost was empty', 'likely']);
    await newItems(page);
    await tap(page, 'Evidence board', 'Planter tag');
    await check('board');
  });
}

for (const account of ['harmony', 'frequency', 'witnesses'] as Account[]) {
  for (const size of [sizes[0], sizes[3]]) {
    test(`${account} lens and front pages hold up at ${size.width}`, async ({ page }, info) => {
      await page.setViewportSize(size);
      await loadDice(page, 15);
      await start(page);
      await gatherThree(page);
      await firstPass(page, ['The Outpost was empty', 'likely']);
      await newItems(page);
      await askIlen(page);
      await chooseAccount(page, account);
      const check = async (name: string) => {
        await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true, animations: 'disabled' });
        expect(await faults(page), name).toEqual([]);
      };
      await check('atrium');
      await tap(page, 'The viewscreen');
      await check('revisit');
      await tap(page, /Accept that the door|Remember the name|Note the missing/, 'Evidence board');
      await check('board');
      await tap(page, 'The Atrium');
      await tap(page, 'See your two front pages');
      await check('front-pages');
    });
  }
}

test('on a laptop, hotspots stay clear of the placeholder label and an open card stays wide', async ({ page }) => {
  await page.setViewportSize(sizes[0]);
  await start(page);
  const label = (await page.locator('.cutaway span').boundingBox())!;
  for (const spot of await page.locator('.hotspot').all()) {
    const b = (await spot.boundingBox())!;
    const hit = b.x < label.x + label.width && label.x < b.x + b.width && b.y < label.y + label.height && label.y < b.y + b.height;
    expect(hit, await spot.innerText()).toBe(false);
  }
  await gatherThree(page);
  await tap(page, 'Evidence board', 'The transmission');
  expect((await page.locator('.card.selected').boundingBox())!.width).toBeGreaterThan(420);
});
