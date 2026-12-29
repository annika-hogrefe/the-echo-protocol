# Chapter 2, part 1 (up to the first playable location) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chapter 1 flows into Chapter 2: arrival, a map, the Undercurrent market with Tam and Dessa, and a rumour that moves when you leave.

**Architecture:** Rumour and notice rules are pure functions in `src/engine/`. A chapter registry gives the UI "the story so far", so no component imports `chapter1` directly. The save moves to version 2 and upgrades version 1.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Playwright. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-29-chapter-2-design.md`

**Part 2** (relay wall, hideout, notice screen, lens look, abilities, aftermath, Oru) gets its own plan after the first review.

## Global Constraints

- Stage = 1 if n is 0, otherwise max(2, 1 + n − k). Never stored, never random, no timer.
- The stage changes only on Leave.
- Essential evidence is never locked behind a roll, class or lens.
- What a character says aloud is the same in every lens.
- WCAG AA, full keyboard play, no flashing, nothing carried by colour alone, 390px screens.
- No buttons that do nothing. Unfinished places read `PLACEHOLDER: <what it will be>` and are not buttons.
- Only palette tokens from `src/ui/styles/tokens.css`. No third-party images.
- No text says or implies KAI cut the transmission.
- Chapter 1's story does not change. All existing tests stay green.
- Nothing is pushed to `main`. Chapter 2 is not published until the director approves it.

## Review Focus

1. A version 1 save made mid-roll in Chapter 1 opens, keeps the roll and does not reroll (Task 1).
2. Reload while inside the market after reading the strip: the stage has not moved yet, and moves once on Leave (Task 4).
3. Pressing Leave twice, or revisiting and leaving, counts nothing more (Task 2).
4. Keyboard focus after Leave lands on the map, not the top of the document (Task 4).
5. On a 390px screen all three market hotspots and Leave are reachable without covering the words (Task 5).

---

### Task 1: More than one chapter, and the save upgrade

**Files:**
- Create: `src/content/chapter2.ts`, `src/content/chapters.ts`, `tests/unit/chapters.test.ts`
- Modify: `src/content/types.ts`, `src/content/validate.ts`, `src/content/fits.ts`, `src/state/reducer.ts`, `src/state/save.ts`, `src/state/GameProvider.tsx`, `src/ui/{Atrium,ChapterEnd,CheckPanel,Conversation,Dossier,EvidenceTray}.tsx`, `src/ui/board/{Board,Errata}.tsx`
- Test: `tests/unit/save.test.ts`

**Interfaces:**
- Produces: `type ChapterNo = 1 | 2`; `storyFor(n: ChapterNo): Chapter` (current chapter's `nodes` and `hotspots`; `evidence`, `claims`, `people`, `items` of every chapter up to n); `GameState.version: 2`, `GameState.chapter: ChapterNo`, `GameState.rumour: null` (Task 2 widens it to `Rumour | null`); `useGame().story: Chapter`.
- `Chapter.account` and `Chapter.frontPages` become optional.

- [ ] **Step 1: Failing tests**

```ts
// save.test.ts
it('upgrades a version 1 save and keeps its roll', () => {
  const { chapter, rumour, ...v2 } = { ...newGame('Rin', 'auditor') };
  const v1 = { ...v2, version: 1, nodeId: 'juno', secondLooks: 2 };
  const loaded = loadGame(memory(JSON.stringify(v1)));
  expect(loaded).toEqual({ status: 'ok', state: { ...v1, version: 2, chapter: 1, rumour: null } });
});
// chapters.test.ts
it('keeps Chapter 1 evidence and claims in Chapter 2', () => {
  expect(storyFor(2).evidence.map((e) => e.id)).toEqual(expect.arrayContaining(storyFor(1).evidence.map((e) => e.id)));
  expect(storyFor(2).claims).toHaveLength(5);
});
it('uses no id twice across chapters', () => {
  const ids = (c: Chapter) => [...Object.keys(c.nodes), ...c.evidence.map((e) => e.id), ...c.claims.map((x) => x.id)];
  const all = [...ids(chapter1), ...ids(chapter2)];
  expect(new Set(all).size).toBe(all.length);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL (`storyFor` not found; save reported corrupt).
- [ ] **Step 3:** Implement. `chapter2` starts with its two claims (`claim.sealTonight` "People will be sealed in tonight", `claim.bulletin` "The bulletin can be relied on") and evidence `ev.relayPost` (origin `tam`), `ev.bulletin` (origin `echo-record`), `ev.strip` (origin `door-recorder`), `ev.tamAccount` (origin `tam`). `loadGame` upgrades before validating. Replace every `chapter1` import in `src/ui` and `src/state` with `story`.
- [ ] **Step 4:** Run `npm test`, `npm run build`, `npm run e2e -- --trace off`. Expected: all PASS, 128 existing browser tests unchanged.
- [ ] **Step 5:** Commit "Let the game hold more than one chapter".

### Task 2: Rumour rules

**Files:**
- Create: `src/engine/rumour.ts`, `tests/unit/rumour.test.ts`
- Modify: `src/engine/types.ts`, `src/state/reducer.ts`, `src/state/save.ts`

**Interfaces:**

```ts
export type LocationId = 'wall' | 'market' | 'hideout';
export type Stage = 1 | 2 | 3 | 4;
export interface Rumour {
  done: LocationId[]; intervened: LocationId[];       // made
  counted: LocationId[]; held: LocationId[];          // counted on Leave
  atDoor: boolean;
}
export const emptyRumour: () => Rumour;
export function stageOf(r: Rumour): Stage;
export function markDone(r: Rumour, at: LocationId): Rumour;
export function intervene(r: Rumour, at: LocationId): Rumour; // no-op unless done; no-op at the door
export function leave(r: Rumour, at: LocationId): Rumour;
export function toDoor(r: Rumour): Rumour;                     // no-op unless all three counted
```

Effects gain `{ type: 'done'; location: LocationId }` and `{ type: 'intervene'; location: LocationId }`; actions gain `{ type: 'leave'; location: LocationId }` (counts, sets `place: 'map'`, `nodeId: null`).

- [ ] **Step 1: Failing tests**

```ts
const visit = (r: Rumour, at: LocationId, help = false) =>
  leave(help ? intervene(markDone(r, at), at) : markDone(r, at), at);
const orders: LocationId[][] = [['wall','market','hideout'], ['wall','hideout','market'], ['market','wall','hideout'],
  ['market','hideout','wall'], ['hideout','wall','market'], ['hideout','market','wall']];

it('runs 1, 2, 3, 4 in every order with no help', () => {
  for (const order of orders) {
    let r = emptyRumour();
    expect([stageOf(r), ...order.map((at) => stageOf(r = visit(r, at)))]).toEqual([1, 2, 3, 4]);
  }
});
it('gives the same end for the same interventions in any order', () => {
  for (const order of orders) {
    expect(stageOf(order.reduce((r, at) => visit(r, at, at === 'market'), emptyRumour()))).toBe(3);
    expect(stageOf(order.reduce((r, at) => visit(r, at, true), emptyRumour()))).toBe(2);
  }
});
it('keeps a step taken at the floor and cancels the next rise', () => {
  const first = visit(emptyRumour(), 'market', true);
  expect([stageOf(first), stageOf(visit(first, 'wall'))]).toEqual([2, 2]);
});
it('counts nothing before the main action, or twice', () => {
  expect(stageOf(leave(emptyRumour(), 'market'))).toBe(1);
  const once = visit(emptyRumour(), 'market');
  expect(leave(once, 'market')).toEqual(once);
});
it('does not move until Leave', () => expect(stageOf(markDone(emptyRumour(), 'market'))).toBe(1));
it('ignores an intervention before the location is done', () =>
  expect(intervene(emptyRumour(), 'market')).toEqual(emptyRumour()));
it('opens the door only after all three', () =>
  expect(toDoor(visit(emptyRumour(), 'market')).atDoor).toBe(false));
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement. `save.ts` rejects a `rumour` whose lists hold unknown locations.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit "Add the rumour rules".

### Task 3: Notice rules (no screen yet)

**Files:**
- Create: `src/engine/notice.ts`, `tests/unit/notice.test.ts`

**Interfaces:**

```ts
export type StatementId = 'closed' | 'noAlarm' | 'tonight' | 'onUs' | 'noFault' | 'onlyAlarm';
export type Heading = 'confirmed' | 'contradicted' | 'assumed' | 'unknown';
export type Names = 'none' | 'ilen' | 'all';
export type Result = 'quiet' | 'shut' | 'rush';
export interface Post { statement: StatementId; heading: Heading; pins: string[] }  // pins are evidence ids
export function stands(p: Post): boolean;
export function reaction(posts: Post[], names: Names): number;
export function resultOf(stage: Stage, posts: Post[], names: Names): Result;
```

Backing table: `closed` confirmed by `ev.strip` or `ev.slip`; `noAlarm` confirmed by `ev.slip`; `tonight`, `onUs` nothing; `noFault` confirmed by `ev.strip`; `onlyAlarm` contradicted by `ev.slip`. Assumed and Unknown always stand.

- [ ] **Step 1: Failing tests**

```ts
const p = (statement: StatementId, heading: Heading, ...pins: string[]): Post => ({ statement, heading, pins });
it('lets no source confirm itself', () => {
  expect(stands(p('closed', 'confirmed', 'ev.tamAccount', 'ev.relayPost'))).toBe(false);
  expect(stands(p('noFault', 'confirmed', 'ev.bulletin'))).toBe(false);
  expect(stands(p('closed', 'confirmed', 'ev.strip'))).toBe(true);
});
it('never counts Assumed or Unknown against you', () => expect(stands(p('tonight', 'unknown'))).toBe(true));
it('reaches every result', () => {
  const truth = [p('closed', 'confirmed', 'ev.strip')];
  expect(resultOf(2, truth, 'none')).toBe('quiet');
  expect(resultOf(4, truth, 'none')).toBe('shut');
  expect(resultOf(4, [], 'none')).toBe('rush');
  expect(resultOf(3, [p('closed', 'contradicted', 'ev.bulletin')], 'none')).toBe('rush');
});
it('adds heat for the whole list, and for calling the sealing confirmed', () => {
  expect(reaction([], 'all')).toBe(1);
  expect(reaction([p('tonight', 'confirmed', 'ev.audio')], 'none')).toBe(1);
  expect(reaction([p('closed', 'confirmed', 'ev.strip'), p('onUs', 'confirmed', 'ev.slip')], 'none')).toBe(0);
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement as in section 8 of the spec.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit "Add the notice rules".

### Task 4: Arrival, map and Leave

**Files:**
- Create: `src/ui/Undercurrent.tsx`, `src/ui/RumourMap.tsx`, `tests/e2e/chapter2.spec.ts`
- Modify: `src/content/chapter2.ts`, `src/ui/{App,ChapterEnd,Spine}.tsx`, `src/state/reducer.ts`, `tests/e2e/helpers.ts`, `tests/unit/content.test.ts`

**Interfaces:**
- Action `{ type: 'nextChapter' }`: sets `chapter: 2`, `rumour: emptyRumour()`, `place: 'arrival'`; only when `chapter1-done` is set.
- `helpers.ts`: `toUndercurrent(page: Page, cls?: string): Promise<void>`.

- [ ] **Step 1: Failing browser tests**

```ts
test('the two front pages lead down to the Undercurrent', async ({ page }) => {
  await toUndercurrent(page);
  await expect(page.getByRole('heading', { name: 'The Undercurrent' })).toBeVisible();
  for (const name of ['Read the relay post', 'Read the bulletin']) await expect(btn(page, name)).toBeVisible();
});
test('the map offers only what is built', async ({ page }) => {
  await toUndercurrent(page);
  await tap(page, 'Read the bulletin', 'Read the relay post', 'Look around');
  await expect(btn(page, 'The market')).toBeVisible();
  await expect(page.getByText('PLACEHOLDER: Relay wall')).toBeVisible();
  await expect(page.getByRole('button', { name: /relay wall|hideout/i })).toHaveCount(0);
});
```

- [ ] **Step 2:** `npm run e2e -- --trace off chapter2`. Expected: FAIL, no button to go on.
- [ ] **Step 3:** Implement. The end of Chapter 1 gets the button "Go down to the Undercurrent" in place of "Chapter 2 … is still being made". Arrival reads the post and bulletin in either order (bulletin first: Harmony +1; post first: Frequency +1), then offers both new claims on the evidence board. The map states the rumour in words from `stageOf`. The Spine's place tab reads "The Undercurrent" in Chapter 2, and focus moves to `main` on every change of `place`.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Open Chapter 2 with the arrival and the map".

### Task 5: The market

**Files:**
- Create: `src/art/characters/tam.svg` (from concept `tam-a`), `src/art/characters/dessa.svg` (from concept `dessa-c`), `src/ui/MarketScene.tsx`
- Modify: `src/art/art.ts`, `src/content/chapter2.ts`, `src/ui/Undercurrent.tsx`, `src/ui/styles/base.css`, `docs/art/characters/README.md`
- Test: `tests/e2e/chapter2.spec.ts`, `tests/unit/content.test.ts`

**Interfaces:**
- `Node` gains `atStage?: Partial<Record<Stage, { narration?: Variant<string>; says?: string }>>`.
- Hotspots `tam` ("Tam"), `dessa` ("Dessa"), `recorder` ("The door recorder"). Reading the strip has effects `collect` and `examine` `ev.strip`, and `done market`. Showing Dessa the strip has `intervene market`; showing the bulletin does not.
- `CHARACTERS.tam`, `CHARACTERS.dessa` with their crop boxes.

Add `toMarket(page)` to `helpers.ts`: `toUndercurrent`, read both, "Look around", "The market".

- [ ] **Step 1: Failing browser tests**

```ts
test('the rumour moves when you leave, not before, and only once', async ({ page }) => {
  await toMarket(page);
  await tap(page, 'The door recorder', 'Read the paper strip', 'Step back');
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', '1');
  await page.reload(); await tap(page, 'Continue');
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', '1');
  await tap(page, 'Leave the market');
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', '2');
  await tap(page, 'The market', 'Leave the market');
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', '2');
});
test('only the strip persuades Dessa', async ({ page }) => { /* bulletin: Dessa says they have read it, choice stays; strip: state.rumour.intervened is ['market'] */ });
test('the market works by keyboard and at 390px', async ({ page }) => { /* useKeyboard; viewport 390×844; all three hotspots and Leave visible and not overlapping the conversation */ });
test('what people say is the same in every lens', async () => { /* content test: no `says` in chapter2 is a lens variant */ });
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Scene: wide and low, stalls under hanging lamps, Door 12 at the far end; lamps lit, queue, shutters for stages 1, 2 and 3, as layers toggled by `data-stage`. Steady Signal stills the lamps and keeps the layers. The strip's title and summary use the four lens texts in section 7 of the spec. Write the draft dialogue (about 550 words) from sections 4 and 5.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Build the Undercurrent market with Tam and Dessa".

### Task 6: Review pack and stop

**Files:**
- Modify: `docs/TRACKING.md`

- [ ] **Step 1:** Screenshot the market at stages 1, 2 and 3, desktop and 390px, plus Tam and Dessa talking. Look at every image and fix what is wrong, test first.
- [ ] **Step 2:** Count the Chapter 2 words shown on one playthrough (`wordCount(chapter2)`) and time one playthrough of arrival and market. Record both against the 8 to 10 minute target.
- [ ] **Step 3:** Update `docs/TRACKING.md`, commit, push the working branch only.
- [ ] **Step 4:** Send the director the screenshots, the two numbers and how to play it. **Stop for review.**
