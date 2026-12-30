# Tracking

## Features

| Milestone | Feature | Status |
|---|---|---|
| M1 | Project skeleton, browser test, deploy workflow | Approved (the workflow publishes the live site on each push to `main`) |
| M2 | Dice, lens, evidence board and save rules | Approved |
| M3 | Chapter 1 vertical slice | Built and tested; awaiting director review and playtest |
| V1 | New visual direction: Atrium scene and chosen cast | Built and tested; awaiting director review |
| V2 | Visor interface: full-window art, passages typed one over the last, numbered replies, evidence slots, round portraits | Built and tested; awaiting director review |
| V3 | Sound (music and effects made in code, with a switch) and slow motion for lamps, figures and title letters | Sound approved by the director ("perfect"): keep as is |
| V4 | Animated recording (per-lens crop, shared caption, timecode leap) in place of placeholders; walking to people and objects; die, ECHO, water and evidence animations. Three story sentences the pictures now show were cut | Built and tested; awaiting director review |
| V5 | Recording redrawn in the room's style: depth, rim-lit ink figures, built bulkhead, haze and scan lines | Published; director chose visor brackets for scene labels |
| V6 | The view closes in on whoever is talking, with their words beside them in a see-through angled panel | Built and tested; awaiting director review |
| V7 | Character sheet and inventory (director chose layout B) | Built and tested; awaiting director review. Class abilities still not usable |
| M4 | Chapter 2 | Complete from the lift to SOL’s message; awaiting the director’s full review. Published 2026-12-29. One fresh review done and its important findings fixed. Length is an untimed estimate: about 2,300 words read in one playthrough, roughly 10 to 12 minutes, at or over the 8 to 10 minute target |
| V8 | Director's round of 2026-12-30: turning station cover, quantum core dice, one-claim-at-a-time evidence board, Chapter 2 places redrawn in layers | Built and tested; awaiting director review. Not published |
| M5–M6 | Chapters 3–4, hearing, endings | Not started |
| M7–M8 | Art, polish, playtesting | Not started |

## Bugs

| # | Steps to reproduce | Expected | Actual | Status |
|---|---|---|---|---|
| 1 | Link a source as "supports", open a check | No hint whether the link was right | A bonus appears only for correct links, and "Not now" is free | Open: director's call |
| 2 | Spend a Second Look, return to the board | Slip reflects it | Slip still says "Second Look earned" | Open, minor |
| 3 | Retreat after two new items | Slip names the one that mattered | Names the first in story order | Open, minor |
| 4 | Link or connect by mistake | Can remove it | Links can be changed, not removed; connections stay | Open, minor |
| 5 | Turn on Steady signal, start a new game | Setting remembered; also offered on cover | Resets; not on cover | Open, minor |
| 6 | Press New game, change your mind | A way back | Only reload | Open, minor |
| 7 | Succeed at the frame-by-frame check | The time gap appears on the board | Only mentioned in the conversation | Open, minor |
| 8 | Narrow or 200% zoomed screen | Bottom bar stays small | Takes up to 150px | Open, minor |

## Director's full list, checked against the game (29 December 2026)

The director sent the full list of work, with the rule that anything since done differently stays as it is now. Checked against the code; unit tests, build and browser tests passed (55 and 112).

### Kept as changed (not to be reverted)
- Look: dark, hand-drawn station (not brutalist collage or a dashboard). Lenses differ by arrangement and type, not the list's blue-white / vibrant colours.
- Sound: approved as it is. The list's "radio interference" is not in it and is not added without a yes.
- Chapter titles: Signal, Noise, Record, Protocol (list: The Transmission, Three Versions of Reality, The Archive, The Echo Protocol).
- Characters: Juno Marr added alongside ARIA, KAI, SOL and ECHO.

### Still to do

| Area | Done | Missing |
|---|---|---|
| Screens | Menu, character creation, exploration, dialogue, evidence board, character sheet with inventory (added after this check) | A separate new game introduction (the menu carries it now) |
| Look and motion | Design system, responsive layout, lens layouts, atmosphere, transitions | Glitch transitions (only haze and scan lines now) |
| Characters | Four classes, five attributes, modifiers | Class abilities (described, not usable); backgrounds (not in the design: to decide) |
| Dice | d20, modifiers, difficulty, naturals, advantage, animation | Disadvantage (not in the design: to decide); dice ideas below |
| State and consequences | Place, evidence, items, faction reputation, decision flags, options that lock and unlock | NPC relationships, quest progress, ending eligibility |
| Saving | Save, resume, damaged-save message | Nothing |
| Story | Chapter 1 (The Atrium, Juno, ECHO) | Chapters 2-4; Undercurrent, Archive, Observatory, Outpost; ARIA, KAI, SOL in play; side quests; hearing; three endings; walkthrough |
| Perception | Trust, three lenses plus mixed, tests, design section 6 | Cross-check terminals; lens content for Chapters 2-4 |
| Final review | Keyboard play, contrast, reduced motion, sound switch | Full pass over every class, branch and ending; console error check; unused code; missing-asset list |
| Release | Public repository, live on GitHub Pages | Full README (objectives, gameplay, features, controls, screenshots, credits, limitations); architecture and visual identity write-ups; research and references; testing and evaluation; presentation outline; manual checklist |
| Needs people | | Director review of Chapter 1; playtests (no results may be written until they happen); deadline and assessment criteria |

### Proposed order
1. Missing Chapter 1 systems: class abilities (the character sheet and inventory view are built).
2. Chapter 2 (M4, `docs/superpowers/specs/2026-12-29-chapter-2-design.md`), Chapter 3 (M5), Chapter 4 with hearing and endings (M6). Each needs approval.
3. Art, polish and playtests (M7, M8).
4. README, documentation, presentation and checklist.

## Later: more interesting dice (director's ideas, wanted "at some point"; A, the Quantum Core, is built)

Brought by the director from a brainstorm with another assistant. All to be added; B, C, E, F and the new wording are not started. The reference pictures are described, not stored (no third-party images).

- **A. Quantum Core** (director's favourite): a small holographic energy core in the centre of the screen. The player activates it, it rotates and destabilises, and a glowing number from 1 to 20 emerges inside it.
- **B. Signal Scan**: a radar-like display sweeps, picks up interference and locks onto a number. Suited to exploration and investigation.
- **C. Probability Engine**: numbers cycle rapidly across the interface, then the outcome resolves. Clean, technical, easy to build.
- **E. Resonance Rings**: concentric rings rotate independently until they align on the result.
- **F. Frequency Analysis**: a fluctuating waveform is analysed and returns a number.
- There was no **D** in what was sent.

Wording: Roll dice → Initiate probability; Roll D20 → ECHO evaluation; Natural 20 → Perfect resolution; Natural 1 → System collapse; Roll again → Recalibrate; Dice result → Probability outcome.

Rules that still apply: the animation only reveals a roll already made; nothing flashes (C in particular); Steady signal and reduced motion show the result at once; the number and outcome are always also in text; the panel looks the same in every lens. To decide first: "ECHO evaluation" could suggest ECHO, an unreliable source, decides the dice.
