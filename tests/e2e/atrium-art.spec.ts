import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { start, tap } from './helpers';

/** Every drawing inside `selector` points at a file that really loads. */
const loads = (page: Page, selector: string) => page.locator(selector).evaluateAll(async (images) =>
  Promise.all(images.map(async (i) => (await fetch(i.getAttribute('href')!)).ok)));

const scene = (page: Page) => page.getByRole('img', { name: /^The Atrium/ });

for (const cls of ['Auditor', 'Mediator', 'Splicer', 'Drifter']) {
  test(`the Atrium is drawn, with the ${cls} standing in it`, async ({ page }) => {
    await start(page, cls);
    await expect(scene(page)).toBeVisible();
    await expect(page.getByText(/PLACEHOLDER: Atrium/)).toHaveCount(0);
    for (const who of [cls.toLowerCase(), 'juno', 'echo'])
      await expect(page.locator(`.scene [data-who="${who}"]`)).toHaveCount(1);
    const results = await loads(page, '.scene image');
    expect(results).toHaveLength(5); // backdrop, frame and three characters
    expect(results).not.toContain(false);
  });
}

test('each way of investigating has its own portrait', async ({ page }) => {
  await page.goto('./');
  await tap(page, 'New game');
  const hrefs = await page.locator('.role .figure image').evaluateAll((images) => images.map((i) => i.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(4);
  expect(await loads(page, '.role .figure image')).not.toContain(false);
});

for (const size of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
  test(`the three places stay apart and on screen at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await start(page);
    const spots = page.locator('.hotspot');
    await expect(spots).toHaveCount(3);
    const boxes = await Promise.all((await spots.all()).map(async (s) => (await s.boundingBox())!));
    for (const [i, a] of boxes.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.x + a.width).toBeLessThanOrEqual(size.width);
      for (const b of boxes.slice(i + 1))
        expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height).toBe(false);
    }
  });
}

/** Names of the ambient animations running in the scene. */
const drifting = (page: Page) => page.evaluate(() => document.getAnimations()
  .filter((a) => (a.effect as KeyframeEffect).target?.closest('.scene-art') && a.playState === 'running')
  .map((a) => (a as CSSAnimation).animationName));

test('mist and motes drift, and Steady signal stops them', async ({ page }) => {
  await start(page);
  await expect(page.locator('.scene-art .mist')).not.toHaveCount(0);
  await expect(page.locator('.scene-art .mote')).not.toHaveCount(0);
  expect(await drifting(page)).toEqual(expect.arrayContaining(['mist', 'mote']));
  await tap(page, 'Steady signal: off');
  expect(await drifting(page)).toEqual([]);
});

test('reduced motion keeps the Atrium still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  expect(await drifting(page)).toEqual([]);
});

test('the cover opens on the station', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.cover-art image')).toHaveCount(2);
  expect(await loads(page, '.cover-art image')).not.toContain(false);
});

test('eyes watch from the dark, and open and close slowly enough never to flash', async ({ page }) => {
  await start(page);
  const eyes = page.locator('.scene-art .watcher');
  await expect(eyes).not.toHaveCount(0);
  const seconds = await eyes.evaluateAll((all) => all.map((e) => parseFloat(getComputedStyle(e).animationDuration)));
  for (const s of seconds) expect(s).toBeGreaterThanOrEqual(6);
});

test('on a laptop, the viewscreen label sits under the recording, not on it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await start(page);
  const art = (await page.locator('.scene-art').boundingBox())!;
  const label = (await page.locator('.hotspot-screen .name').boundingBox())!;
  // the recording plays inside the eclipse, which ends 552 of 900 units down the drawing
  expect(label.y).toBeGreaterThan(art.y + art.height * (552 / 900));
});

test('every drawing is a file the browser can actually read', async ({ page }) => {
  const dir = 'src/art';
  const files = [...readdirSync(dir), ...readdirSync(`${dir}/characters`).map((f) => `characters/${f}`)].filter((f) => f.endsWith('.svg'));
  expect(files.length).toBeGreaterThan(8);
  await page.goto('./');
  for (const file of files) {
    const error = await page.evaluate((source) => new DOMParser().parseFromString(source, 'image/svg+xml').querySelector('parsererror')?.textContent ?? null,
      readFileSync(`${dir}/${file}`, 'utf8'));
    expect(error, file).toBeNull();
  }
});
