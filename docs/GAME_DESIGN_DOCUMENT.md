# The Echo Protocol: Game Design Document

**Status:** Draft 1, awaiting creative director approval. **Contains full story spoilers.**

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

**What the full recording does not show:** what ARIA knew when they gave the order, anything outside the camera's frame, or audio from inside the section.

## 4. Characters

Each is presented differently by each lens. The person stays the same; the framing doesn't.

| Character | Wants | Has done | Harmony frames them as | Frequency frames them as | Witnesses frames them as |
|---|---|---|---|---|---|
| **ARIA**, ECHO administrator | No second war | Sealed the door; let the record be changed | A steady public servant | The one who closed the door | A signature and a timestamp |
| **KAI**, hacker | Justice for a sibling | Cut the footage | A destabiliser | A truth-teller | An editor of records |
| **SOL**, archivist | A record nobody can rewrite | Stayed silent | An unreliable hoarder | A coward or a secret ally | A careful custodian |
| **ECHO**, central AI | To prevent misunderstanding | Rewrote and personalised the record | A calm guide | A censor | A process log |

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
WCAG AA contrast, full keyboard play, no flashing, nothing carried by colour alone, respect for reduced-motion settings. **Steady Signal** removes motion and distortion but keeps every difference in information, including the tells. Screen readers get the same content as sighted players, including omissions.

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
4. **Rate** each claim: *unproven*, *likely* or *established*.

### 7.3 Corroboration
Every item records its **origin**. Two items from the same origin are not independent: three reposts of the cut clip count once. A claim with two independent supporting origins gives **advantage** on rolls that use it.

### 7.4 Being wrong
- The board never marks an answer right or wrong on the spot. It accepts what the player concludes.
- Later evidence can put a claim under strain. The player may revise it, which prints an **erratum** recording what they used to believe.
- Unrevised weak claims can be attacked in the hearing.

Built-in reversals:
| Early conclusion | Overturned by |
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
| 2. Noise | Undercurrent | KAI, the rumour and the bulletin, first cross-check | 8 | 2,200 |
| 3. Record | Archive, Observatory | SOL's recording, the cut, your filtered feed | 12 | 2,600 |
| 4. Protocol | Outpost | Reconstruction, hearing, broadcast | 10 | 2,200 |
| Endings | | Outcome and feed debrief | 2 | 600 |

Word counts include lens variants, which are written only for about 25 key moments. The total is 9,400.

Branches split and rejoin, using flags, trust and reputation.

**Side quests:** *The Thirty-One* (recover names), *Dead Air* (trace the transmission), *Quiet Hours* (a family who believes a different version). Quiet Hours is the first to cut if time is short.

## 10. The hearing

A turn-based confrontation with ARIA, at most 5 rounds. **Credibility** (yours, 0–10, starts at 6) and **Certainty** (ARIA's, 0–10, starts at 8).

| Action | Roll | Effect |
|---|---|---|
| Present a claim from your board | Logic | Lowers Certainty if supported; weak or strained claims cost Credibility |
| Question | Empathy | Uncovers ARIA's reasoning |
| Listen | None | Restores Credibility; ARIA may offer something |
| Appeal | Presence | Lowers Certainty, depending on reputation |

ARIA's counter-arguments call for Resolve checks, and some of them are correct. Losing is not game over: it changes whether ARIA cooperates with the broadcast.

## 11. Endings

| Ending | Choice | Requirement | Gain | Cost |
|---|---|---|---|---|
| **The Perfect Peace** | Endorse a managed account | None | No violence | The dead stay erased |
| **The Open Signal** | Release everything raw | None | Nothing is hidden | Rumour and reprisals outrun context |
| **The Third Frequency** | Publish the accounts side by side with sources and open questions | All of the below | People can check for themselves | Agreement is slow; some refuse to take part |

Third Frequency requires: the full recording examined; at least one item from each faction; the filtered feed discovered; no unsupported claim rated *established*; and at least two factions at reputation −1 or higher.

The debrief shows what the player's feed never showed them and which conclusions they revised. It does not rank the endings.

## 12. Visual direction

**An experimental digital publication, an investigative archive and a failing information network.**

- Screens are composed as editorial spreads: oversized headlines, columns, marginalia, footnotes, redactions, errata.
- Each lens is a different publication: Harmony an official bulletin, Frequency a pirate zine, Witnesses an archive finding aid.
- The evidence board is a collage table of clippings, pins and annotations.
- No card grids, glass panels, neon glow or game HUD.
- Environments are isometric cutaways; characters are cut-paper silhouettes with large eyes and one accent colour.

**Colour:** ink `#0D0E12`, paper `#E8E1C9`, signal red `#E5452F`, Harmony blue `#2F6BFF`, magenta `#FF3DA5`, acid `#C6F432`.
**Type:** Syne (display), IBM Plex Mono (data), Atkinson Hyperlegible (reading).

**Production:** interface, type, effects and simple shapes are built in code. Complex art appears as placeholders reading `PLACEHOLDER: <what it will be>`. Reference images by other artists are not used or stored in the repository. Sound is left out of the vertical slice.

## 13. Technical architecture

React, TypeScript, Vite, plain CSS, LocalStorage, GitHub Pages.

```
src/
  engine/    checks, trust, lens, board, hearing, endings (pure TypeScript)
  content/   chapters, dialogue, evidence, claims, characters (typed data)
  state/     one reducer, versioned save and load
  ui/        screens and components
  lenses/    presentation per lens
docs/
```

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
7. Choose whose account to open first. This gives a lead of at least 2, so the lens changes.
8. Revisit the Atrium and the transmission and see them framed differently.
9. Save and continue.

To guarantee step 7, earlier Chapter 1 choices give each faction at most 1 point and the final choice gives 3.

**Done when:** it plays start to finish by keyboard and mouse, with Steady Signal, on the built site; tests pass; and at least one person other than the developer has played it and can say how the view changed.

## 15. Milestones (each needs approval)

| # | Milestone | Done when |
|---|---|---|
| M0 | This document | Approved |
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
| Sensitive themes | Fictional peoples, no gore, content note at start |

## 18. Builder's discretion
Exact layouts, component breakdown, dialogue wording within the beats above, difficulty tuning and animation timing. Changes to story, factions, endings or design rules need approval.
