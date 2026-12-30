# The Echo Protocol: Game Design Document

**Status:** Approved by the creative director (draft 2). **Contains full story spoilers.**

---

## 1. Intent

A browser-based narrative investigation RPG, inspired by tabletop D&D, in which the player's own interface is one of the suspects.

**Central question:** If everyone has access to information but everyone receives a different version of reality, can society still agree on the truth?

**Player experience:** form a belief, act on it, then discover what shaped it.

**Context:** university Digital Media project, solo developer at present, English. Deadline and assessment criteria are to be confirmed.

### Goals
- A complete playthrough of 20–40 minutes, about 8,000–10,000 words.
- The player's decisions change how events, characters, evidence and dialogue are presented.
- Media literacy is learned by playing.

### Non-goals
Multiplayer, free movement, physical combat, voice acting, AI-generated text at runtime, mobile-first design.

### Anti-goals (failure even if it works)
- It reads as a lesson or a quiz.
- One faction or character turns out to be simply right or simply to blame.
- The lenses are only colour themes.
- It looks like a generic sci-fi dashboard.

### Design rules
1. **The dice are honest. The interface isn't.** Rolls, controls and saves are never falsified.
2. Every distortion has a tell the player can notice.
3. No single source, lens or recording is the whole truth.
4. Essential evidence is never locked behind a roll, class or lens.
5. Collecting is not understanding.
6. Changing your mind in the light of evidence is rewarded. Being wrong is not punished.

## 2. Setting and premise

2489, aboard the orbital station NOVA-9, part of **The Collective** of human and non-human colonies. **ECHO**, an AI, runs communications, news and archives to prevent misunderstanding. A transmission appears showing an event that officially never happened, and different people receive different versions of it. The player is an independent investigator with no prior tie to the station.

## 3. What actually happened (writers' truth)

| When | Event |
|---|---|
| Eleven months ago, 03:09 | Fire starts in the Outpost. |
| 03:12 | ARIA orders the section sealed. 31 people are inside. |
| Following days | ECHO, judging that the news would restart an old conflict (most of the dead are Vesh), records the Outpost as empty. |
| Since then | SOL holds the full recording and says nothing. |
| Now | KAI, whose sibling died, cuts the 40 seconds showing the fire and transmits the rest. ECHO serves each audience a different version. |

**Deliberately unresolved:** whether the door could safely have stayed open longer. A pressure log suggests a 90-second margin, but that sensor had a recorded fault. No evidence settles it.

The player can investigate the margin through the pressure log, the sensor's fault report and a technician's account. Each adds something and none closes the question. The writers have no hidden answer, and no dialogue, ending or debrief supplies one.

**What the full recording does not show:** what ARIA knew when they gave the order, anything outside the camera's frame, or audio from inside the section.

## 4. Characters

Each is presented differently by each lens. The person stays the same; the framing doesn't.

| Character | Wants | Has done | Harmony frames them as | Frequency frames them as | Witnesses frames them as |
|---|---|---|---|---|---|
| **ARIA**, ECHO administrator | No second war | Sealed the door; let the record be changed | A steady public servant | The one who closed the door | A signature and a timestamp |
| **KAI**, hacker | Justice for a sibling | Cut the footage | A destabiliser | A truth-teller | An editor of records |
| **SOL**, archivist | A record nobody can rewrite | Stayed silent | An unreliable hoarder | A coward or a secret ally | A careful custodian |
| **ECHO**, central AI | To prevent misunderstanding | Rewrote and personalised the record | A calm guide | A censor | A process log |

### 4.1 The thirty-one

Thirty-one people died: 22 Vesh and 9 others. The Vesh are a people, not a single voice: these people and their families disagree with one another, including about what should be made public.

All 31 have a name, an age and one personal detail. Six have stories the player can follow:

| Person | Who they were | How the player meets them | Left behind |
|---|---|---|---|
| **Ilen Saar** (Vesh) | Hydroponics grower who traded seedlings for gossip | Plants in the Atrium that a neighbour still waters | A partner, Oru, who was told Ilen never worked there |
| **Tovi Saar** (Vesh) | Ilen and Oru's child, 9, visiting on a school rest day | A drawing kept in Oru's quarters | Oru |
| **Mirat Ossel** (Vesh) | Door technician, proud and careless with paperwork | The sensor fault report carries Mirat's unfinished note | A sibling who thinks release would blame Mirat |
| **Hesh Dural** (Vesh) | Retired translator who helped negotiate the peace | Old recordings in the Archive | A daughter who wants silence, to protect that peace |
| **Ines** (human) | Cook, and KAI's sibling | A voice message KAI has never finished playing | KAI |
| **Bram Teller** (human) | Night-shift medic who was off duty and went in to help | A shift roster that does not list Bram | A friend who has been called a liar for saying Bram was there |

Writing rules for them:
- A person is introduced through their life before their death.
- Their words and belongings are not only clues. Some can simply be read or heard.
- Final private messages are released only as the family wishes, or at a cost the game shows.
- Every ending says what happens to these people's names and families.

## 5. Factions

Each has a moment where its method helps and one where it harms.

| Faction | Belief | Helps | Harms |
|---|---|---|---|
| **Harmony** | Central information keeps peace | Ch2: a verified safety bulletin stops a panic the rumour mill started | Ch3: a bereaved family is told their relative never lived on the Outpost |
| **Frequency** | Nobody should control the flow | Ch2: leaked names give that family their first proof | Ch3: an unchecked "culprit list" gets an innocent technician attacked |
| **Witnesses** | Original records must survive | Ch3: metadata exposes that the footage was cut | Ch3–4: SOL's months of waiting for a "complete" record let the lie settle; releasing raw files exposes private final messages |

## 6. Perception System

### 6.1 Trust and lens
Each faction has a **trust score** that rises with the player's choices: whom they believe, what they open first, how they phrase conclusions. The **lens** is the faction leading by 2 or more points. Otherwise the interface is **Mixed**. The lens therefore drifts and can change back.

Trust (what shapes your view) is separate from reputation (what a faction thinks of you, −3 to +3).

### 6.2 What a lens changes
| Layer | Changes |
|---|---|
| Events | Headline, order of facts, what is in frame |
| Characters | Epithet, portrait crop, which history is mentioned |
| Evidence | Title, summary, which properties are shown first |
| Dialogue | Narration, the player's suggested replies, how an NPC's tone is described |

What an NPC says aloud is the same in every lens. What the game tells you about it is not.

### 6.3 Truths, omissions, misreadings

| Lens | Gets right | Leaves out | Misleads by | Tell |
|---|---|---|---|---|
| **Harmony** | The fire was real and spreading | The dead, their names, dissent | Calling a decision a "procedure" | Gaps in record numbers |
| **Frequency** | People were inside and it was hidden | Sources, timing, the fire | Presenting a cut clip as proof of intent | Duplicated timestamps |
| **Witnesses** | What the files contain and when they changed | Motives and anything unrecorded | Treating the camera's view as the whole event | `[inaudible]`, frame-edge notes |

The Witnesses lens looks neutral, which is what makes its misreading persuasive.

### 6.4 Example: the door at 03:12
- **Harmony:** "Safety protocol contained a fire in a low-occupancy section."
- **Frequency:** "THEY SHUT THE DOOR ON THEM."
- **Witnesses:** "03:12:04. Door 7 closes. Two figures visible. Audio: [inaudible]."
- **Mixed:** "A door closes. You can't yet say why."

### 6.5 Cross-check terminals
One use each in chapters 2, 3 and 4. The player views one item through another lens. The two versions appear side by side and differences are not highlighted for them.

### 6.6 Accessibility
WCAG AA contrast, full keyboard play, no flashing, nothing carried by colour alone, respect for reduced-motion settings (on a device that asks for reduced motion, Steady Signal starts on, and the player may switch it off). **Steady Signal** removes motion and distortion but keeps every difference in information, including the tells. Screen readers get the same content as sighted players, including omissions.

## 7. Evidence board

The central investigative mechanic.

### 7.1 Three kinds of object
| Object | Meaning | Example |
|---|---|---|
| **Evidence** | Something you can examine | The transmission; the pressure log |
| **Claim** | An interpretation that might be true | "ARIA sealed the door knowing people were inside" |
| **Person** | Someone who made, altered, holds or appears in something | KAI |

### 7.2 What the player does
1. **Examine** evidence to uncover properties (origin, time, gaps). Unexamined evidence can be linked, but weakly.
2. **Link** evidence to claims as *supports*, *contradicts* or *doesn't settle it*.
3. **Connect** people to evidence as *made*, *altered*, *held* or *appears in*.
4. **Rate** each claim: *unproven*, *likely*, *established* or *open question* (the evidence cannot settle it).

The board shows one claim at a time (director's choice, 2026-12-30): what the player has placed stands in three columns, *supports it*, *doesn't settle it* and *contradicts it*, with everything else waiting underneath. A placed item can be taken off again. There are no lines drawn between cards.

### 7.3 Corroboration
Every item records its **origin**. Two items from the same origin are not independent: three reposts of the cut clip count once. A claim with two independent supporting origins gives **advantage** on rolls that use it.

### 7.4 The erratum
Revising a conclusion is one of the best things a player can do.

- The board never marks an answer right or wrong on the spot. It accepts what the player concludes.
- Later evidence can put a claim under strain. The player may lower, raise or replace it. Retreating from a position in the light of that evidence prints an **erratum**: what they believed, what changed it and what they believe now.
- Errata are kept as a visible publication of their own, styled as honest corrections and never as a list of mistakes.

**What an erratum earns**

| Reward | Effect |
|---|---|
| **Second Look** | One token to reroll any check, keeping the better result. Hold up to 3. |
| **A new angle** | Unlocks a line of dialogue or a detail in evidence already examined |
| **Concede** (hearing) | Presenting an erratum restores Credibility and lowers ARIA's Certainty: admitting an error is persuasive |
| **Debrief** | The errata are shown as part of what the investigator did well |

**What earns an erratum** (all must be true):
- The player held a position: *likely*, *established* or *open question*. *Unproven* is not a position.
- They then examined **new** evidence that contradicts or qualifies the claim. Another copy from an origin already seen is not new.
- They now claim less certainty: *established* to *likely* or lower, *likely* to *unproven*, either to *open question*, or *open question* to *unproven*.
- The claim has not earned an erratum before.

Each chapter gives every starting claim a later piece of contrary or qualifying evidence, so careful players who took a modest position still have real revisions to make.

**What is not punished:** holding a belief that the player had no means to doubt. Only insisting on *established* after examining contrary evidence has a cost.

Built-in reversals:
| Early conclusion | Challenged by |
|---|---|
| "The door was closed for no reason" | The 40 missing seconds |
| "The footage is a fake" | Metadata: real footage, cut |
| "The Witnesses' file is untouched, so it's complete" | The camera's blind side |
| "My feed shows what everyone sees" | The Ch3 comparison of feeds |

## 8. Rules

### 8.1 Attributes
Logic (contradictions), Empathy (motives), Signal (technology), Presence (persuasion), Resolve (resisting pressure).

### 8.2 Classes
| Class | Logic | Empathy | Signal | Presence | Resolve | Ability (once per chapter) |
|---|---|---|---|---|---|---|
| Auditor | +3 | 0 | +1 | −1 | +2 | *Chain of Custody:* reveal who altered an item |
| Mediator | 0 | +3 | −1 | +2 | +1 | *Common Ground:* reopen a failed conversation |
| Splicer | +2 | 0 | +3 | −1 | +1 | *Strip Filter:* see an item's raw data, unframed but still incomplete |
| Drifter | −1 | +2 | +1 | +3 | 0 | *Word on the Deck:* get a second, unofficial account |

Character creation: name and class.

### 8.3 Checks
d20 + attribute + evidence bonus (0 to +2), against 8, 12, 15 or 18. Advantage from corroboration (7.3). Natural 20 adds a discovery; natural 1 adds a complication. Failure moves the story forward at a cost. The game saves after every roll. The difficulty is shown before the roll.

### 8.4 Inventory
Items (access chip, data shard, SOL's token) are kept apart from evidence. Items open places or actions; evidence supports claims.

## 9. Structure

| Chapter | Place | Beats | Minutes | Words |
|---|---|---|---|---|
| 1. Signal | Atrium | Creation, transmission, first claim, first lens shift | 5–8 | 1,800 |
| 2. Noise | Undercurrent | KAI, the rumour and the bulletin, first cross-check | 8–10 | 3,000 |
| 3. Record | Archive, Observatory | SOL's recording, the cut, your filtered feed | 12 | 2,600 |
| 4. Protocol | Outpost | Reconstruction, hearing, broadcast | 10 | 2,200 |
| Endings | | Outcome and feed debrief | 2 | 600 |

Word counts include lens variants, which are written only for about 25 key moments. The stories of the thirty-one add about 500, for a total of about 10,700.

Branches split and rejoin, using flags, trust and reputation.

**Side quests:** *The Thirty-One* (recover names), *Dead Air* (trace the transmission), *Quiet Hours* (Oru, who has been told that Ilen and Tovi were never there). Dead Air is the first to cut if time is short.

Chapter 1 ends by setting two front pages side by side: the unsorted draft and the edition the player's first account produced. Each shows its headline, what it had and what it left out, followed by the player's errata and current positions. Neither page is marked correct.

## 10. The hearing

A turn-based confrontation with ARIA, at most 5 rounds. **Credibility** (yours, 0–10, starts at 6) and **Certainty** (ARIA's, 0–10, starts at 8).

| Action | Roll | Effect |
|---|---|---|
| Present a claim from your board | Logic | Lowers Certainty if supported. An unsupported claim has no effect; one insisted on against examined evidence costs Credibility |
| Question | Empathy | Uncovers ARIA's reasoning |
| Concede an erratum | None | Restores Credibility and lowers Certainty |
| Listen | None | Restores Credibility; ARIA may offer something |
| Appeal | Presence | Lowers Certainty, depending on reputation |

ARIA's counter-arguments call for Resolve checks, and some of them are correct. Losing is not game over: it changes whether ARIA cooperates with the broadcast.

## 11. Endings

| Ending | Choice | Requirement | Gain | Cost |
|---|---|---|---|---|
| **The Perfect Peace** | Endorse a managed account | None | No violence | The dead stay erased |
| **The Open Signal** | Release everything raw | None | Nothing is hidden | Rumour and reprisals outrun context |
| **The Third Frequency** | Publish the accounts side by side with sources and open questions | All of the below | People can check for themselves | Agreement is slow; some refuse to take part |

Third Frequency requires: the full recording examined; at least one item from each faction; the filtered feed discovered; no claim still rated *established* against evidence the player has examined (they can review the board before the hearing); and at least two factions at reputation −1 or higher.

The debrief shows what the player's feed never showed them and which conclusions they revised, presented as part of good investigating. It reports the door margin as unresolved. It does not rank the endings.

## 12. Visual direction

**A dark, layered teal station in deep space, framed in ragged black and inhabited by black hand-drawn surreal creatures.** (Director's change, replacing the cyan operating-system direction.)

- The Atrium is a place: dome, sky, hydroponic trunks and the viewscreen, drawn in layers from pale to black.
- The mood is dark, uneasy and science-fiction: deep space, an eclipse behind the viewscreen, hull struts with steady warning lamps, a deck grid, low mist, drifting motes and pale eyes that slowly close in the dark. Movement is slow, never flashes, and stops under Steady Signal and reduced motion.
- Characters are black silhouettes with off-white details, not all human. The chosen designs are listed in `docs/art/characters/README.md`.
- The interface uses the same teal palette, with pale mint as the only accent; green, amber and coral for status only.
- Space Grotesk for reading and headings, IBM Plex Mono for data. One line-icon set.
- When someone speaks (director's direction), the view closes in on them where they stand, and their name and words stand beside them in a see-through panel with clipped corners, a solid name tab and a striped foot, in the game’s own colours. The narrator leaves the view wide.
- The character sheet (director's choice) stands your character in the middle, with attributes, ability and faction standing in the same angled panels around them and the inventory along the foot.
- Lenses differ by arrangement and type treatment, not by colour: Harmony centred and numbered, Frequency offset and doubled, Witnesses monochrome and referenced.
- The art is SVG in `src/art/` and drawn in code. Colour values live in `src/ui/styles/tokens.css`:

| Token | Value | Use |
|---|---|---|
| `deep-space` | `#02050a` | Page background |
| `navy` | `#050b12` | Background layer |
| `panel` | `#08111a` | Panels |
| `elevated` | `#10222e` | Raised surfaces |
| `border` | `#1e3b49` | Lines |
| `muted-blue` | `#3a6a74` | Secondary lines and art |
| `accent` | `#a8e6d4` | The only accent (pale mint) |
| `accent-light` | `#ddebdd` | Accent highlight |
| `white` | `#e8f1ea` | Text |
| `muted` | `#9dbdb6` | Secondary text |
| `disabled` | `#5d7a7c` | Inactive |
| `ok`, `warn`, `error` | `#8fd1a0`, `#e0b46a`, `#f2735b` | Status only |

**Built so far:** the cover, the Atrium scene, Chapter 2's lift, relay wall, market, hideout and Door 12, the characters, the recording, the close-up conversation view and the character sheet. The evidence board and front pages use the colours and type but have no art of their own yet.

**Director's choices, 2026-12-30:** the cover is NOVA-9 seen from outside, with the station, its planet and moons and the echo rings turning slowly. Every place is drawn in the Atrium's layers: far dark, pooled light, figures, a black foreground, haze and scan lines. A roll is shown as a quantum core that reveals the number already rolled.

**Production:** all art is drawn in code for this project. Art still to come reads `PLACEHOLDER: <what it will be>`. Reference images by other artists are not used or stored in the repository. Sound (director's addition): a low drone with distant bells, and short effects for clicks, typing, dice and new evidence, all made in code. It starts only after the player's first click, has an on/off switch on the cover and in the menu, and never carries information on its own. Lamps, figures and the title letters drift slowly; Steady signal and reduced motion still them.

## 13. Technical architecture

React, TypeScript, Vite, plain CSS, LocalStorage, GitHub Pages.

```
src/
  engine/    checks, trust, lens, board, hearing, endings (pure TypeScript)
  content/   chapters, dialogue, evidence, claims, characters (typed data)
  state/     one reducer, versioned save and load
  ui/        screens and components
docs/
```

The look of each lens is in `src/ui/styles/`. The hearing and endings rules are not written yet.

- Rules live in `engine/`, apart from React, so they can be tested directly.
- Lens variants sit beside the base text in content, so a missing one falls back to Mixed.
- A content test catches broken links, unreachable endings and claims with no evidence.
- No state or game libraries. Vitest for rules, Playwright for playthroughs.

## 14. Chapter 1 vertical slice

1. Name and class.
2. The Atrium: three hotspots, two characters (a resident and an ECHO terminal).
3. Watch the transmission; examine it.
4. Gather three pieces of evidence, two of which share an origin.
5. Make and rate a first claim on the board.
6. At least two D20 checks, one able to use advantage.
   One new detail then challenges the first claim, so the player can print a first erratum and earn a Second Look. Ilen Saar is introduced through the Atrium plants.
7. Choose whose account to open first. This gives a lead of at least 2, so the lens changes.
8. Revisit the Atrium and the transmission and see them framed differently.
9. Save and continue.

To guarantee step 7, earlier Chapter 1 choices give each faction at most 1 point and the final choice gives 3.

**Done when:** it plays start to finish by keyboard and mouse, with Steady Signal, on the built site; tests pass; and at least one person other than the developer has played it and can say how the view changed.

## 15. Milestones (each needs approval)

| # | Milestone | Done when |
|---|---|---|
| M0 | This document, then an implementation plan | Both approved; no code before that |
| M1 | Skeleton and build | Runs locally; deploy workflow ready |
| M2 | Rules engine | Checks, trust, lens and board tested |
| M3 | Chapter 1 slice | Section 14 met |
| M4 | Chapter 2 | Playable, with cross-check |
| M5 | Chapter 3 | Playable, with reversals and side quests |
| M6 | Chapter 4 | Hearing and all endings reachable |
| M7 | Art and polish | Placeholders reviewed or replaced |
| M8 | Playtesting | 3–5 complete playthroughs; fixes made |

Nothing is pushed to GitHub without explicit approval.

## 16. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| Point-and-click dioramas inside an editorial interface | Strong place and identity; moderate art | **Chosen** |
| Text-first terminal | Cheap and accessible; weak exploration | Not chosen |
| Free-roaming character | Most game-like; too costly | Not chosen |

## 17. Risks

| Risk | Mitigation |
|---|---|
| Lens variants multiply writing and testing | Limit to key moments; shared fallback |
| The board feels like homework | Few objects per chapter; consequences shown through story |
| Players never notice the distortion | Tells, cross-checks, Chapter 1 playtest |
| Final art is beyond a solo developer | Placeholders must remain presentable; decide after M3 |
| Sensitive themes | Fictional peoples with no real-world parallels, individual lives, a child's death handled without depiction, no gore, content note at start |

## 18. Builder's discretion
Exact layouts, component breakdown, dialogue wording within the beats above, difficulty tuning and animation timing. Changes to story, factions, endings or design rules need approval.
