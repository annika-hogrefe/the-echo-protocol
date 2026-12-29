# The Echo Protocol: Chapter 1 Vertical Slice Implementation Plan

> **Historical record.** This is the plan as it stood on 28 December 2026. The colours, fonts and art described here have since been replaced. For the current look see section 12 of `docs/GAME_DESIGN_DOCUMENT.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A playable Chapter 1 that shows the core loop, the evidence board, D20 checks, a first erratum and the first lens change.

**Architecture:** Rules are pure TypeScript in `src/engine/`. Story is typed data in `src/content/`. One reducer holds the game state and saves it to LocalStorage. React draws the state through the active lens.

**Tech Stack:** React, TypeScript, Vite, plain CSS, Vitest, Playwright.

**Spec:** `docs/GAME_DESIGN_DOCUMENT.md`; for Tasks 6–10 also `docs/superpowers/specs/2026-12-28-chapter-1-design.md`, which wins where the two plan sections below differ.

## Global Constraints

- Node `>=22.12`. Versions: `react` and `react-dom` `^19.3`, `vite` `^8.4`, `@vitejs/plugin-react` `^6.4`, `typescript` `^7.1`, `vitest` `^5.1`, `@playwright/test` exactly `1.63.0` (matches the installed browser).
- Fonts are self-hosted: `@fontsource/syne`, `@fontsource/ibm-plex-mono`, `@fontsource/atkinson-hyperlegible`. This avoids requests to a font service.
- No other dependencies without explaining why and getting approval.
- Vite `base` is `/the-echo-protocol/`.
- Colours: ink `#0D0E12`, paper `#E8E1C9`, signal red `#E5452F`, Harmony blue `#2F6BFF`, magenta `#FF3DA5`, acid `#C6F432`.
- The dice are honest: rolls, controls and saves look and behave the same in every lens.
- What a character says aloud never varies by lens.
- WCAG AA contrast, full keyboard play, no flashing, nothing carried by colour alone.
- Unfinished art reads `PLACEHOLDER: <what it will be>`. No third-party images.
- No buttons that do nothing.
- **Never push, open a pull request or create an issue without explicit approval.**
- Commits end with the session's attribution lines.
- **Stop for approval after Task 1 (M1), Task 5 (M2) and Task 10 (M3).**

## Review Focus

1. A damaged or outdated save: the game says so and offers a new start, never a blank screen. (Task 5)
2. LocalStorage blocked or full: play continues with a visible "progress is not being saved" notice. (Task 5)
3. Reloading right after a roll: the same result is shown and cannot be rerolled for free. (Task 5)
4. Double click or held Enter on a choice or roll: it applies once. (Task 5)
5. Farming by revisiting a hotspot or flipping a rating: trust, rewards and errata are granted once. (Tasks 4, 5)

---

## Chapter 1 design (for approval with this plan)

**Atrium hotspots:** the public viewscreen, an ECHO terminal, a planter.
**Resident:** Juno Marr, a neighbour who still waters Ilen Saar's plants.

| Evidence | Origin id | Note |
|---|---|---|
| `ev.transmission` | `cut-clip` | Examining finds a jump in the timecode if the Signal check succeeds |
| `ev.repost` | `cut-clip` | A resident's repost. Looks like a second source and isn't |
| `ev.notice` | `echo-record` | ECHO's notice that the Outpost was empty |
| `ev.planterTag` | `hydroponics` | Juno gives it freely: Ilen Saar, Outpost bay |
| `ev.doorLog` | `maintenance` | Released after the first pass. Contradicts `claim.fabricated`; doesn't settle `claim.shutIn` |

**Claims:** `claim.fabricated` "The footage is fabricated"; `claim.empty` "The Outpost was empty"; `claim.shutIn` "People were shut behind that door".

**Order:** collect the first three → check 1 (Signal, 12) → rate a first claim → Juno gives the tag → chance to revise (first erratum) → check 2 (Empathy, 12: Juno talks about Ilen; advantage if `claim.shutIn` is corroborated) → "Whose account do you open first?" → the Atrium again through the new lens.

**Design decisions**
- **A. Advantage:** a support link counts towards advantage only if the story agrees with it. The board never says a link is wrong, but a wrong one gives no advantage later.
- **B. Class abilities:** they arrive in Chapter 2. In Chapter 1, classes differ by their attributes.

---

### Task 1: Project skeleton (M1)

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/ui/App.tsx`, `playwright.config.ts`, `.gitignore`, `.github/workflows/deploy.yml`, `CLAUDE.md`, `docs/TRACKING.md`
- Modify: `README.md`
- Test: `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: scripts `dev`, `build` (`tsc --noEmit && vite build`), `preview`, `test` (`vitest run`), `e2e` (`playwright test`).

- [ ] **Step 1:** Write `smoke.spec.ts`: test `loads the title` expects a level-1 heading `The Echo Protocol` and no console errors.
- [ ] **Step 2:** Configure the toolchain. Playwright's `webServer` builds, then previews. Run `npm run e2e -- --trace off`; expect FAIL (no heading).
- [ ] **Step 3:** Add `App` with the heading. Run `npm run build` and `npm run e2e -- --trace off`; expect PASS.
- [ ] **Step 4:** Add the deploy workflow (on push to `main`: `npm ci`, `test`, `build`, publish `dist` to Pages). It runs nothing until you approve a push and enable Pages.
- [ ] **Step 5:** `CLAUDE.md` records the tool rules, approval gates and design rules. `TRACKING.md` lists features by milestone and a bug table (steps, expected, actual, status). `README.md` gives run and test commands without spoilers.
- [ ] **Step 6:** Commit `Set up project skeleton`. Stop for approval.

### Task 2: D20 checks

**Files:**
- Create: `src/engine/types.ts`, `src/engine/checks.ts`
- Test: `tests/unit/checks.test.ts`

**Interfaces:**
- Produces:
  - `Attribute = 'logic'|'empathy'|'signal'|'presence'|'resolve'`
  - `ClassId = 'auditor'|'mediator'|'splicer'|'drifter'`; `CLASSES: Record<ClassId, Record<Attribute, number>>` (spec 8.2)
  - `CheckSpec { attribute: Attribute; dc: 8|12|15|18; evidenceBonus: 0|1|2; advantage: boolean }`
  - `CheckResult { spec: CheckSpec; dice: number[]; kept: number; modifier: number; total: number; success: boolean; natural: 'twenty'|'one'|null }`
  - `rollCheck(spec, attrs: Record<Attribute, number>, rng: () => number): CheckResult`
  - `secondLook(prev: CheckResult, attrs, rng): CheckResult` (rerolls, keeps the higher total)

- [ ] **Step 1:** Write tests: `adds attribute and evidence bonus`; `meets the difficulty succeeds`; `advantage rolls two and keeps the higher`; `flags natural 20 and 1`; `second look never lowers the total`; `class table matches the spec`; `rng of 0 and 0.999999 give 1 and 20`. Success is `total >= dc`; a natural 20 or 1 adds story, not automatic success or failure.
- [ ] **Step 2:** `npm test`; expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test`; expect PASS. Commit `Add D20 check rules`.

### Task 3: Trust, lens and variants

**Files:**
- Create: `src/engine/lens.ts`
- Test: `tests/unit/lens.test.ts`

**Interfaces:**
- Produces:
  - `Faction = 'harmony'|'frequency'|'witnesses'`; `Lens = Faction|'mixed'`
  - `lensFor(trust: Record<Faction, number>): Lens`
  - `Variant<T> = { mixed: T } & Partial<Record<Faction, T>>`; `view<T>(v: Variant<T>, lens: Lens): T`
  - `clampReputation(n: number): number` (−3 to 3)

- [ ] **Step 1:** Write tests: `mixed at zero`; `lead of 1 stays mixed`; `lead of 2 sets the lens`; `tie at the top is mixed`; `lens can change back`; `missing variant falls back to mixed`; `reputation clamps`.
- [ ] **Step 2:** `npm test`; expect FAIL. **Step 3:** Implement. **Step 4:** expect PASS; commit `Add lens rules`.

### Task 4: Evidence board and erratum

**Files:**
- Create: `src/engine/board.ts`
- Test: `tests/unit/board.test.ts`

**Interfaces:**
- Produces:
  - `Relation = 'supports'|'contradicts'|'unsettled'`; `Rating = 'unproven'|'likely'|'established'|'open'`; `PersonRole = 'made'|'altered'|'held'|'appears'`
  - `EvidenceFacts { id: string; origin: string; bearsOn: Record<string, Relation> }`
  - `Board { collected: string[]; examined: Record<string, number>; links: Record<string, Relation>; people: {personId: string; evidenceId: string; role: PersonRole}[]; ratings: Record<string, {rating: Rating; at: number}>; errata: Erratum[]; seq: number }`
  - `Erratum { claimId: string; from: Rating; to: Rating; promptedBy: string }`
  - `emptyBoard()`, `collect(b, id)`, `examine(b, id)`, `link(b, evidenceId, claimId, relation)`, `connect(b, personId, evidenceId, role)`, each returning `Board`
  - `rate(b, claimId, rating, facts: EvidenceFacts[]): { board: Board; erratum: Erratum|null }`
  - `supportingOrigins(b, claimId, facts): number`; `hasAdvantage(b, claimId, facts): boolean` (2 or more)
  - `strainedClaims(b, facts): string[]`

**Rules to implement**
- A support counts only if the player linked it as *supports* and the content agrees. (See design decision A below.)
- An erratum needs a held position (not `unproven`), a retreat to less certainty, and new contrary or qualifying evidence examined since the position was taken. One per claim (spec 7.4).
- Strained means rated `established` while an examined item contradicts it.

- [ ] **Step 1:** Write tests: `same origin counts once`; `two origins give advantage`; `a wrong support link adds nothing`; `unproven to likely or established earns nothing`; `a retreat after contrary or qualifying evidence prints an erratum`; `no erratum without newer evidence`; `flip-flop earns only one`; `first rating is not an erratum`; `linking unknown or uncollected evidence changes nothing`; `established against examined contrary evidence is strained`; `open rating is never strained`.
- [ ] **Step 2:** `npm test`; expect FAIL. **Step 3:** Implement. **Step 4:** expect PASS; commit `Add evidence board rules`.

### Task 5: Game state and saving (completes M2)

**Files:**
- Create: `src/state/reducer.ts`, `src/state/save.ts`
- Test: `tests/unit/reducer.test.ts`, `tests/unit/save.test.ts`

**Interfaces:**
- Consumes: Tasks 2–4.
- Produces:
  - `GameState { version: 1; name: string; classId: ClassId; nodeId: string|null; place: string; flags: Record<string, true>; trust; reputation; secondLooks: number; inventory: string[]; board: Board; lastCheck: {choiceId: string; result: CheckResult; rerolled: boolean}|null; usedChoices: Record<string, true>; steady: boolean }`
  - `Effect` union: `trust`, `reputation`, `flag`, `collect`, `examine`, `item`
  - `newGame(name, classId): GameState`
  - `Action` union: `choose {choiceId, effects, next}`, `resolveCheck {choiceId, result}`, `secondLook {result}`, `open {nodeId}`, `travel {place}`, `board/link`, `board/connect`, `board/rate`, `setSteady`
  - `reducer(state, action, facts): GameState`
  - `loadGame(storage): {status:'ok'; state} | {status:'none'} | {status:'corrupt'}`; `saveGame(storage, state): boolean`

Dice are rolled outside the reducer and passed in, so the reducer stays pure.

- [ ] **Step 1:** Write tests: `a choice applies its effects once`; `repeating a used choice changes nothing`; `a resolved check cannot be resolved again`; `second look spends one token, once per check`; `an erratum adds a token, capped at 3`; `save and load round-trips`; `saved roll survives reload`; `invalid JSON, wrong version and missing fields give corrupt`; `a throwing storage returns false and does not crash`.
- [ ] **Step 2:** `npm test`; expect FAIL. **Step 3:** Implement; key `echo-protocol/save`. **Step 4:** expect PASS; commit `Add game state and saving`. Stop for approval.

### Task 6: Chapter 1 content

**Files:**
- Create: `src/content/types.ts`, `src/content/chapter1.ts`, `src/content/validate.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces:
  - `Node { id; speaker: string; says?: string; narration: Variant<string>; choices: Choice[] }`
  - `Choice { id; label: Variant<string>; next: string|null; effects?: Effect[]; requires?: string; check?: {attribute; dc; claimId?; evidenceId?; onSuccess: Outcome; onFailure: Outcome} }`; `Outcome { next: string|null; effects: Effect[] }`
  - `EvidenceDef extends EvidenceFacts { title: Variant<string>; summary: Variant<string>; detail: string }`
  - `Chapter { start; nodes; places; evidence; claims; people }`; `chapter1: Chapter`
  - `validate(chapter): string[]` (empty when sound)

`evidenceBonus` is +1 per independent origin supporting the check's claim, up to 2.

- [ ] **Step 1:** Write tests: `chapter 1 has no broken links or unreachable nodes`; `every evidence reference exists`; `every claim has evidence bearing on it`; `essential evidence does not depend on a successful check`; `every claim gains contrary or qualifying evidence after the first pass`; `before the account choice no path gives any faction more than 1 trust`; `each account choice gives 3`; `all three lenses differ for the account revisit, the transmission and each character description`; `stays between 1,500 and 2,100 words`.
- [ ] **Step 2:** `npm test`; expect FAIL.
- [ ] **Step 3:** Implement the validator, then write the script to the order above and the voices in spec 4–6. Each lens includes something true, something missing and its tell.
- [ ] **Step 4:** expect PASS; commit `Add Chapter 1 script`.

### Task 7: Visual foundation and character creation

**Files:**
- Create: `src/ui/styles/tokens.css`, `src/ui/styles/base.css`, `src/ui/Masthead.tsx`, `src/ui/CreateCharacter.tsx`, `src/ui/Placeholder.tsx`, `src/state/GameProvider.tsx`
- Modify: `src/ui/App.tsx`
- Test: `tests/e2e/create.spec.ts`

**Interfaces:**
- Produces: `useGame(): { state: GameState|null; dispatch(a: Action): void; start(name, classId): void; reset(): void; saveFailed: boolean }`; `<Placeholder label={string}/>`

- [ ] **Step 1:** Write e2e tests: `creates a character by keyboard`; `empty name cannot begin`; `continue restores the character`; `corrupt save offers a new game`; `content note appears before play`. Class abilities are described and marked "from Chapter 2", with no ability button.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Build using the frontend-design skill: editorial spread, oversized headline, columns and rules; no card grid.
- [ ] **Step 4:** Expect PASS. Screenshot at 1440×900 and 390×844 and review. Commit.

### Task 8: Atrium, dialogue and dice

**Files:**
- Create: `src/ui/Place.tsx`, `src/ui/Dialogue.tsx`, `src/ui/CheckPanel.tsx`, `src/ui/Transmission.tsx`
- Test: `tests/e2e/atrium.spec.ts`

**Interfaces:**
- Consumes: `chapter1`, `rollCheck`, `useGame`.

- [ ] **Step 1:** Write e2e tests (fixed random source injected with Playwright's `addInitScript`): `three hotspots open by keyboard`; `difficulty and modifier show before rolling`; `success and failure lead to different text and both continue`; `double click rolls once`; `reload keeps the roll`; `second look appears only with a token`.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Build. The transmission is a placeholder frame with timed captions that can be paused and read in full. Results are announced to screen readers.
- [ ] **Step 4:** Expect PASS. Commit.

### Task 9: Evidence board

**Files:**
- Create: `src/ui/board/Board.tsx`, `src/ui/board/EvidenceItem.tsx`, `src/ui/board/ClaimColumn.tsx`, `src/ui/board/Errata.tsx`
- Test: `tests/e2e/board.spec.ts`

- [ ] **Step 1:** Write e2e tests: `links evidence to a claim by keyboard`; `connects a person`; `rates a claim without saying right or wrong`; `revising after the tag prints an erratum and a Second Look`; `origins are shown once examined`; `usable at 390px wide`.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Build as a collage table. Linking uses select-then-place, so it never needs dragging.
- [ ] **Step 4:** Expect PASS. Screenshot and review. Commit.

### Task 10: Lenses and full playthrough (completes M3)

**Files:**
- Create: `src/lenses/harmony.css`, `src/lenses/frequency.css`, `src/lenses/witnesses.css`, `src/ui/SteadyToggle.tsx`, `src/ui/ChapterEnd.tsx`
- Test: `tests/e2e/playthrough.spec.ts`
- Modify: `docs/TRACKING.md`, `README.md`

- [ ] **Step 1:** Write e2e tests: `each account choice changes the lens` (×3); `spoken lines are identical across lenses`; `steady signal removes animation and keeps the same text`; `reduced motion is respected`; `dice panel looks the same in every lens`; `plays start to finish without console errors`.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Style each lens as its publication (spec 12). Each has its tell (spec 6.3). The chapter end says what comes next, with no dead "continue" button.
- [ ] **Step 4:** `npm test`, `npm run build`, `npm run e2e -- --trace off`; all PASS.
- [ ] **Step 5:** Screenshot every screen in each lens at both sizes; check contrast and keyboard order; log bugs in `TRACKING.md`.
- [ ] **Step 6:** Commit. Stop for your playtest, plus one other person who can say how the view changed.
