# Chapter 2, part 2 (the rest of the chapter) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chapter 2 plays from the lift to SOL's message: relay wall, KAI's hideout, class abilities, Door 12, the notice and what follows.

**Architecture:** New rules (slip stacks, KAI's stance, the notice draft) are pure functions in `src/engine/`. Story words stay in `src/content/chapter2.ts`. The three places share one screen layout. The save moves to version 3 and upgrades versions 1 and 2.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Playwright, Web Audio. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-29-chapter-2-design.md` (contains spoilers, as this plan does)

## Global Constraints

- Stage = 1 if n is 0, otherwise max(2, 1 + n − k). **n:** different locations completed and left, each joining the first time you Leave after completing it. **k:** successful interventions, each counted on the first Leave from its location after it succeeds. The stage changes only on pressing Leave: not on completing, entering, revisiting or reloading, and never by leaving an uncompleted location. A revisit can lower it, never raise it. Going to Door 12 freezes it. Nothing is timed.
- Ilen (Vesh grower, Oru's partner) and Ines (human cook, KAI's sibling) are two different people.
- Essential evidence is never locked behind a roll, class or lens.
- Spoken words are the same in every lens.
- Sound never carries information on its own: every sound has its words on screen.
- No text says or implies KAI cut the transmission. No ability says anything about the transmission. Nothing touches the door margin.
- No buttons that do nothing. No third-party images or audio.
- WCAG AA, full keyboard play, no flashing, nothing carried by colour alone, 390px screens. Steady Signal keeps every difference in information.
- About 3,000 words for the whole chapter (1,625 written so far, all variants). Cut background lines first.
- Chapter 1's story does not change. All existing tests stay green.
- Commit locally only. Nothing is pushed to any branch without the director's explicit approval.
- Character art is provisional until the director has reviewed it in the game.

## My calls where the design is silent (director: change any of these)

1. **The six slips** are four from Tam's post and two quoting the bulletin. The design says two stacks but does not name them.
2. **The old audio** is made in code: the three-note chime, noise and a wordless muffled voice. The words are on screen. No recorded voice.
3. **The chime notice** is an eighth piece of evidence (`ev.chimeNotice`). It unsettles the old audio without dating it: lower-deck speakers were to be changed "as parts arrive". It joins the board only once you have heard the recording, and earns an erratum only if you then lower a "likely" or "established" rating on "People will be sealed in tonight". Anyone can ask KAI where the recording came from; KAI says only that it is not from last night.
4. **Stacking** uses two buttons on each slip, the same by mouse and keyboard. No dragging.
5. **Oru** tells you Tovi's name after the notice, only if you posted Ilen's name alone.
6. **Third source** offers every held item except the post and the bulletin, including ones that back nothing.
7. **The chapter ends** on SOL's message, then plain words that Chapter 3 is still being made. No button to it.

## Review Focus

1. Reload between a failed or passed Empathy roll and Continue: same roll, no second roll, a used Second Look stays used (Task 4).
2. Reload at Door 12 mid-notice: the sorting, pins and source are kept, and no route leads back to a place (Task 7).
3. Changing the third source after pinning it: the old pins go, and a Confirmed left with no pin cannot be posted (Task 6).
4. A class never uses its ability (for Mediator, KAI agrees first time): the chapter still finishes (Task 5).
5. The notice screen at 390px by keyboard: six statements, nothing clipped, focus never lost after sorting (Task 7).

---

### Task 1: Groundwork and the part 1 loose ends

**Files:**
- Create: `src/ui/Place.tsx`
- Modify: `src/engine/rumour.ts`, `src/engine/types.ts`, `src/content/types.ts`, `src/content/chapter2.ts`, `src/state/{reducer,save}.ts`, `src/ui/{Market,Conversation}.tsx`
- Test: `tests/unit/{rumour,save,content2}.test.ts`, `tests/e2e/chapter2.spec.ts`

**Interfaces:**
- `GameState.version: 3`, adding `slips: Record<string, Stack>` (`type Stack = 'a' | 'b'`, `{}` at start) and `notice: NoticeState | null` (null until Door 12; the type is filled in by Task 6, `null` only here).
- `Choice.forClass?: ClassId`: shown only to that class.
- `Place({ id, title, scene, hotspots, next, onBoard })`: the layout now in `Market.tsx`; `Market` uses it.
- `markDone`, `intervene`, `leave` do nothing when `atDoor`.

- [ ] **Step 1: Failing tests:** a version 2 save loads as version 3 with `slips: {}` and `notice: null`, keeping its rumour; `leave` and `markDone` return the same object when `atDoor`; a `forClass` choice is hidden from other classes; Tam's account detail does not say who wrote the post; `dessa` offers "Ask about their own shutter" after `showed-strip` until heard; `dessa.showBulletin` sets `met-dessa`; no Dessa line says "your notice"; the 390px test loops over Tam, Dessa and the recorder.
- [ ] **Step 2:** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement. No visible change to the market except the four tidy-ups.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Prepare for the rest of Chapter 2".

### Task 2: Slip rules

**Files:**
- Create: `src/engine/slips.ts`, `tests/unit/slips.test.ts`
- Modify: `src/state/reducer.ts`, `src/state/save.ts`

**Interfaces:**

```ts
export const allPlaced: (ids: string[], at: Record<string, Stack>) => boolean;
/** `wrong` is the first slip to pull down: one that is not a copy of the others in its stack. */
export function pin(origins: Record<string, string>, at: Record<string, Stack>): { ok: true } | { ok: false; wrong: string };
```

Action `{ type: 'slip'; id: string; stack: Stack }`.

- [ ] **Step 1: Failing tests:** `pin` is ok for either naming of the stacks; a single stray slip is the one returned; everything in one stack is not ok; `allPlaced` is false with one missing.
- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement. The stray is the first slip whose origin is in the minority in its stack. `save.ts` rejects a stack other than `a` or `b`.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit "Add the slip rules".

### Task 3: The relay wall and Oru

**Files:**
- Create: `src/ui/{Wall,WallScene,SlipStacks}.tsx`, `src/art/characters/oru.svg` (from concept `oru-b`)
- Modify: `src/content/{chapter2,types}.ts`, `src/art/art.ts`, `src/ui/{Undercurrent,RumourMap}.tsx`, `src/ui/styles/base.css`, `docs/art/characters/README.md`
- Test: `tests/unit/content2.test.ts`, `tests/e2e/chapter2.spec.ts`

**Interfaces:**
- `Chapter.slips?: { id: string; origin: string; text: string }[]` (six).
- Hotspots at the wall: `slips` ("The message slips"), `oru` ("Oru"). `Hotspot` gains `place?: LocationId`, and each place shows only its own (Chapter 1 has none).
- Evidence `ev.list` (origin `shift-roster`, contradicts `claim.empty`), `ev.oruAccount` (origin `oru`, contradicts `claim.empty`).
- Reading the list needs every slip placed; it collects and examines `ev.list` and does `done wall`. "Pin your stacks to the wall" needs `done wall`; success does `intervene wall`; failure names the slip pulled down ("that one isn't a copy of that") and allows re-sorting.
- `BUILT` in `RumourMap` gains `wall`. `map.places.wall` gains `helped` and `looks` (stages 1 to 3 from spec 3.5; 4 is 3 plus one line).

- [ ] **Step 1: Failing tests:** content (six slips, two origins; `done` and `intervene` for the wall come from exactly those choices); browser (stack by keyboard alone, list appears only when all six are placed, wrong pin is pulled down and can be re-sorted, correct pin then Leave shows the help line on the map, stacks survive a reload, wall then market and market then wall give the same stage).
- [ ] **Step 2:** Run both. Expected: FAIL.
- [ ] **Step 3:** Implement. Scene: a tall service shaft covered in lit slips; neat, then overlapping with the bulletin half buried, then painted over, as layers on `data-stage`. About 400 words. The list is a shift roster: Ines is not on it, and neither are Bram or Tovi. Nothing on screen remarks on Ines.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Build the relay wall with Oru".

### Task 4: KAI's hideout

**Files:**
- Create: `src/ui/{Hideout,HideoutScene}.tsx`, `src/engine/stance.ts`, `tests/unit/stance.test.ts`
- Modify: `src/content/chapter2.ts`, `src/ui/{Undercurrent,RumourMap,sound}.ts(x)`, `src/ui/styles/base.css`
- Test: `tests/unit/content2.test.ts`, `tests/e2e/chapter2.spec.ts`

**Interfaces:**
- `stanceOf(flags: Record<string, true>): 'open' | 'closed' | 'wary'`: `kai-pulled` is open; otherwise `kai-failed` is closed; otherwise wary.
- `play('oldAudio')`: three-note chime, noise, muffled wordless voice.
- Hotspots `deck` ("The audio deck"), `notice` ("The station notice"), `kai` ("KAI").
- Evidence `ev.audio` (origin `old-recording`, supports `claim.sealTonight`), `ev.slip` (origin `station-maintenance`, contradicts `claim.sealTonight` and `claim.bulletin`, four lens texts from spec 7), `ev.chimeNotice` (origin `station-notice`, unsettled on `claim.sealTonight`, `positionOnly: true`).
- `EvidenceFacts.positionOnly?: boolean` in `engine/board.ts`: such evidence prompts an erratum only when the old rating was `likely` or `established`.
- The notice can be read at any time; "Compare it with the recording" (needs the audio) collects and examines `ev.chimeNotice`. The notice says lower-deck speakers will be changed as parts arrive. No text for the audio or notice says the recording is old.
- "Ask where the recording came from" (after `done hideout`, any stance): not from last night, KAI had it already.
- "Play it and listen behind the voice" collects and examines `ev.audio` and `ev.slip`, does `done hideout`. The transcript on screen includes "[three-note deck chime]".
- Check `hideout.pull`: Empathy 12, after `done hideout`. Success: `intervene hideout`, flag `kai-pulled`. Failure: flag `kai-failed`. Also "Challenge him" (sets `kai-failed`) and "Ask about the paused message" (always offered, gives his motive; nothing can play it).
- Reading the slip's print details gives Witnesses +1 and shares flag `read-closely` with the pen marks.

- [ ] **Step 1: Failing tests:** reading the notice and hearing the audio alone adds no erratum and changes no rating; with `positionOnly`, open to unproven earns none and likely to open earns one; `stanceOf` for all three; content (slip needs no roll, class or lens; no line pairs KAI with cutting the transmission); browser (slip reaches the board by playing the recording; success and failure with `loadDice`; reload before Continue keeps the roll; the words are on screen with sound off; no button plays the paused message).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Scene: narrow and crooked, salvaged screens; KAI relaxed, screens full of the wall, KAI not smiling, KAI packing. About 550 words.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Build KAI's hideout".

### Task 5: Class abilities, then the first stop

**Files:**
- Modify: `src/content/chapter2.ts`, `src/ui/{Dossier,Cover}.tsx`, `docs/TRACKING.md`
- Test: `tests/unit/content2.test.ts`, `tests/e2e/chapter2.spec.ts`, `tests/e2e/{dossier,play}.spec.ts`

**Interfaces:**
- One choice per class, `forClass` set, label starting with the ability's name, `unless: 'ability-used'`, setting `ability-used`: Chain of Custody on the list, Common Ground after `kai-failed` (one honest answer and a second check `hideout.pullAgain`), Strip Filter on the audio, Word on the Deck at the market. What each reveals, and the route without it, are the table in spec 9.
- Character sheet and cover read "Once a chapter, from Chapter 2."; the sheet adds "Used." after `ability-used`.

- [ ] **Step 1: Failing tests:** each class sees only its own ability, once; each class can finish all three places without it; a Mediator who passes first time never sees Common Ground.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. About 150 words.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Add the four class abilities".
- [ ] **Step 6:** Screenshot the wall and hideout at stages 1 to 3, desktop and 390px, and look at each. Screenshot Oru, Tam and Dessa as they really appear, in the scene and talking, and attach the Oru concept sheet (A, B, C). Update tracking and commit locally. **Stop: the director reviews the two places and all three characters. Their art is not final until then.**

### Task 6: The notice draft

**Files:**
- Modify: `src/engine/notice.ts`, `src/state/{reducer,save}.ts`
- Test: `tests/unit/{notice,reducer,save}.test.ts`

**Interfaces:**

```ts
// StatementId gains 'insufficient': never sorted or pinned, may be posted.
export interface Draft {
  source: string | null;
  headings: Partial<Record<StatementId, Heading>>;
  pins: Partial<Record<StatementId, string[]>>;
  posted: StatementId[];                                  // up to three, in order
  names: Names;
  look: { evidenceId: string; lens: Lens } | null;        // once
}
export const emptyDraft: () => Draft;
export function chooseSource(d: Draft, id: string): Draft; // keeps only post, bulletin and new source pins
export function sort(d: Draft, s: StatementId, h: Heading): Draft;
export function togglePin(d: Draft, s: StatementId, evidenceId: string): Draft;
export function togglePost(d: Draft, s: StatementId): Draft;
export function ready(d: Draft): boolean;                   // six placed; confirmed and contradicted pinned
export function postsOf(d: Draft): Post[];             // 'insufficient' posts with heading 'unknown'
export function canPost(d: Draft): boolean;             // ready, and at least one posted
export function originsPinned(pins: string[], facts: EvidenceFacts[]): number;
export function overreached(posts: Post[]): StatementId[];
export type NoticeState = Draft & { result: Result | null };
```

Actions: `toDoor` (sets `atDoor`, `place: 'door'`, `notice`), `notice/source|sort|pin|names|post-toggle|look`, `notice/post` (sets `result` from `resultOf(stageOf(rumour), postsOf(draft), names)`; applies spec 8's trust and reputation). After `result` is set, notice actions do nothing.

- [ ] **Step 1: Failing tests:** `ready` false with five placed or an unpinned Confirmed; changing source drops its pins; a fourth post is refused; a second look is refused; the post and its author's account count as one origin; an empty notice cannot be posted; a notice of only `insufficient` can, and reaches the same result as any notice with nothing definite; posting Contradicted on statement 1 lowers Frequency; names `ilen` or `all` add Frequency trust; a second `notice/post` changes nothing.
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Frequency "thinks less of you" is reputation −1.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit "Add the notice draft rules".

### Task 7: Door 12 and the notice screen

**Files:**
- Create: `src/ui/{Door,Notice,DoorScene}.tsx`
- Modify: `src/content/{chapter2,types}.ts`, `src/ui/{Undercurrent,RumourMap}.tsx`, `src/ui/styles/base.css`
- Test: `tests/unit/content2.test.ts`, `tests/e2e/chapter2.spec.ts`

**Interfaces:**
- `Chapter.door?: { arrive: Record<Stage, string>; statements: Record<StatementId, { text: string; from: 'rumour' | 'bulletin' }>; names: Record<Names, string> }`.
- The map shows "Go to Door 12" once all three are counted, with "Once you go, the other places are closed to you."
- One screen, three steps: third source (radio group); six statements, each with four headings (radio group) and pin checkboxes, showing "Origins pinned: N" and never right or wrong; then write (one to three statements, one of which may be the uncertainty statement, the names, "Post the notice"). With nothing chosen, words say to choose at least one.
- One lens look: pick one of the post, bulletin, strip or slip (only those held) and one other view; both side by side, differences not marked. Harmony centred and numbered, Frequency offset and doubled, Witnesses referenced.

- [ ] **Step 1: Failing browser tests:** the button appears only after three Leaves; "Post the notice" appears only when `canPost`; the uncertainty statement alone can be posted; the whole screen works by keyboard at 390px with focus kept; reload mid-notice keeps every choice; the lens look can be used once; nothing on screen says whether a statement stands.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. The crowd at the door scales with the stage and stage 4 carries a stall frame. About 200 words.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Add Door 12 and the notice".

### Task 8: Aftermath and the way to Chapter 3

**Files:**
- Create: `src/ui/Aftermath.tsx`
- Modify: `src/content/{chapter2,types}.ts`, `src/ui/{Door,Spine}.tsx`
- Test: `tests/e2e/chapter2.spec.ts`, `tests/unit/content2.test.ts`

**Interfaces:**
- `Chapter.aftermath?`: a line for each `Result`, plus lines for overreach, Tam shouted down, Ilen only, whole list, and nothing definite (spec 8; honest uncertainty is not treated as a mistake).
- The aftermath shows your notice as posted, what happened, a button to the evidence board (errata work as before), then SOL: "You are comparing copies. Would you like to see what they were copied from?", then "Chapter 3 is still being made."

- [ ] **Step 1: Failing tests:** quiet, shut and rush are each reached in a browser; each extra line appears only for its cause; an overreaching statement is named afterwards and not before; nobody dies in any line; all six visit orders end at the same result for the same choices (unit).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. About 250 words.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Commit "Finish Chapter 2 with the aftermath".

### Task 9: Art sweep, length and the final stop

**Files:**
- Create: `src/ui/LiftScene.tsx`
- Modify: `src/ui/Undercurrent.tsx`, `src/ui/RumourMap.tsx`, `docs/TRACKING.md`, `tests/e2e/chapter2.spec.ts`

- [ ] **Step 1: Failing test:** no `PLACEHOLDER:` text anywhere in a full Chapter 2 playthrough; a full playthrough of each class finishes.
- [ ] **Step 2:** Run. Expected: FAIL on the arrival art.
- [ ] **Step 3:** Draw the lift arrival; remove the now unused `BUILT` list.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e -- --trace off`. Expected: PASS.
- [ ] **Step 5:** Count words shown on a stage 3 playthrough. Cut background lines if the estimate passes 10 minutes. Record it as an estimate.
- [ ] **Step 6:** Screenshot every new screen, desktop and 390px, look at each, fix test first. Update tracking and commit locally.
- [ ] **Step 7:** One fresh whole-branch review, one fix pass. **Stop for the director's full chapter review.**
