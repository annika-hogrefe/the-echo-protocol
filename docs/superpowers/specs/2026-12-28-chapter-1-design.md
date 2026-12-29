# Chapter 1 vertical slice: design

> **Historical record.** Approved and built. The publication styles, cut-paper art, placeholders and "No sound" described here have since been replaced; the screen flow and story beats still stand. For the current look see section 12 of `docs/GAME_DESIGN_DOCUMENT.md`.

Builds on `docs/GAME_DESIGN_DOCUMENT.md`. **Contains spoilers.**

## 1. Screens and navigation

| Screen | Contents | Leads to |
|---|---|---|
| Cover | Title, content note, New game, Continue (only with a save) | Character or Atrium |
| Character | Name, four classes with attributes | Atrium |
| Atrium | Cutaway with three hotspots, also listed as text buttons | A conversation or item |
| Conversation | A column over the Atrium: narration, speech, choices | Back to the Atrium |
| Check | Inside the column: attribute, difficulty, modifiers, roll, result, Second Look, Continue | Conversation |
| Evidence board | Evidence, claims, people, ratings | Atrium |
| Errata | Each correction, newest first | Board |
| Account choice | Three accounts to open first | Revisit |
| Chapter end | What you held, what you revised, what is next | Cover |

A bottom "spine" holds Atrium, Evidence board (once you have evidence), Errata (once you have one), Second Looks and Steady signal. There are no web addresses per screen; a reload returns to the saved game.

At 390px wide the spread becomes one column, and the board becomes a list: pick evidence, then a claim, then a relation.

## 2. Interaction sequence

1. Cover, content note, character.
2. Atrium: the viewscreen plays the transmission.
3. Optional check, **Signal 12**: scrub the footage. Success finds a jump in the timecode.
4. Collect a resident's repost (viewscreen) and ECHO's "Outpost was empty" notice (terminal).
5. First pass on the board. Open items to examine them, link them, take a position on any claim or leave it unproven. A line explains: "You can change your mind. Changing it for a good reason counts."
6. Choose "Done for now". The game accepts any state of the board.
7. Two new items: Juno gives the planter tag; the terminal releases the Door 7 cycle record.
8. Revise if you wish. A retreat prints an erratum and gives a Second Look.
9. Check, **Empathy 12**: Juno talks about Ilen. Bonus and advantage come from your links about `claim.shutIn`. Failure: Juno stops early and Witnesses reputation falls by 1.
10. "Whose account do you open first?" ECHO's bulletin, an unsigned relay message, or a request to the Witness archive.
11. The page is reset in the new lens. Revisit the viewscreen and Juno.
12. Chapter end. Saved.

### Revision opportunities
| Claim | New item after the first pass | How it bears |
|---|---|---|
| The footage is fabricated | Door 7 cycle record: a door did close at 03:12 | contradicts |
| The Outpost was empty | Planter tag | contradicts |
| People were shut behind that door | Door 7 cycle record: occupancy reading unavailable | doesn't settle it |

So a player who took a modest "likely" on any claim has a real reason to reconsider. A player who took no position earns nothing and loses nothing.

## 3. The first Perception System shift

The same moment is reset as a different publication (see the mock-up).

| | Mixed | Harmony | Frequency | Witnesses |
|---|---|---|---|---|
| Form | Unfinished proof | Official bulletin | Pirate zine | Archive finding aid |
| Layout | Loose, misregistered | Centred, numbered | Overlapping, tilted | Table with reference codes |
| Picture | Whole still | Cropped to the seal | Blown up on the hand | Uncropped, edges marked |
| New clue | | An alarm at 03:09 | "I. Saar was in there" | 40 seconds missing |
| Left out | | Who was there | Sources and timing | Motive, anything off-frame |
| Tell | | Section 3 is missing | Duplicated timestamp | "Left of frame: not recorded" |

Effect on play: headline, captions, evidence titles and summaries, Juno's description and your suggested replies change. What Juno says aloud, the dice and the controls don't. The change happens in one deliberate transition; with Steady signal or reduced motion it is instant. Each lens clue is flavour for this chapter and is not needed to progress.

## 4. Visual assets

| Built in code | Labelled placeholder |
|---|---|
| Typography, layouts, four lens styles | Atrium isometric cutaway |
| Torn edges, misregistration, scan interference | Transmission still (one placeholder, three crops) |
| Cut-paper silhouettes: player classes, Juno, ECHO | Planter close-up |
| Evidence clippings, board links, erratum slip, dice stamp | |

No sound. Fonts are self-hosted.

## 5. How the M2 rules connect

| M2 system | In the interface |
|---|---|
| `rollCheck`, `secondLook` | Check panel rolls, then sends `resolveCheck` or `secondLook` |
| `lastCheck` | Survives reload; Continue sends `choose` with id `<choice>:outcome` |
| `supportingOrigins`, `hasAdvantage` | Evidence bonus (up to +2) and advantage, shown before rolling |
| `board/examine`, `link`, `connect`, `rate` | Opening, linking and rating on the board |
| Erratum returned by `rate` | Slip on the board, Errata screen, one Second Look |
| `lensFor(trust)` | Chooses the publication style and each text variant |
| `saveGame`, `loadGame` | After every action; notices for blocked or damaged saves |

No new rules are needed. "Done for now" uses an ordinary flag.

## 6. Testing criteria

The slice is finished when all of these hold:
- A full playthrough works for each of the four classes and each of the three accounts, by keyboard alone and by mouse.
- Each account changes the lens; spoken lines are identical across lenses; the dice panel looks the same in all.
- For each claim, a "likely" position can earn an erratum; an untouched board finishes the chapter.
- Both outcomes of both checks continue; a reload never rerolls; double clicks apply once.
- Steady signal and reduced motion remove movement and keep every clue and tell.
- No console errors, no horizontal scrolling at 390×844 and 1440×900, text contrast meets WCAG AA.
- Damaged or blocked saves show a message, never a blank screen.
- `npm test`, `npm run build` and `npm run e2e -- --trace off` pass.
- Screenshots of every screen in every lens have been reviewed.
- You and one other person have played it, and they can say how the view changed. This one needs people.
