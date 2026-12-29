# Chapter 2, "Noise": design, revision 2 (approved)

Builds on `docs/GAME_DESIGN_DOCUMENT.md`. **Contains spoilers.** Nothing here is built.

**Approved by the creative director**, with concepts Tam A, Dessa C and Oru B, the removal of Ines from the leaked list, and stacked eyes as the Vesh trait.

## 0. Summary

A door in the Undercurrent closed by itself last night, with no alarm. That much is true. By the time you arrive it is turning into "tonight they seal us in". ECHO's bulletin is wrong that seals only close on alarm. You visit three places in any order while the rumour grows, then compare sources and write the notice posted at Door 12.

| Target | Value |
|---|---|
| Words, all variants | About 3,000 |
| Play time | 8 to 10 minutes (estimate, not yet measured) |
| Locations | Relay wall, market, KAI's hideout |
| Named characters | KAI, Tam, Dessa, Oru |

## 1. Sequence

| Step | What happens | What the player does |
|---|---|---|
| 1. Arrival | The lift opens. The relay post and the bulletin reach your handheld together. | Choose which to read first. Take a position on two new claims. |
| 2. Explore | Three locations, any order. | One main action each, plus one optional intervention each. |
| 3. Door 12 | Opens once all three are finished. A crowd waits. Nothing is timed. | Choose when to go. |
| 4. Notice | Rumour, bulletin and one other source, side by side. | Sort statements, then write. |
| 5. Aftermath | The Undercurrent reacts. | Revisit claims, print errata. |
| 6. Hook | A message from SOL. | Leave for the Archive. |

## 2. The truth, the rumour and the bulletin

**Writers' truth:** after the transmission appeared, "administration" ordered a silent seal test on Door 12 at 02:40, with the alarm muted. ECHO ran it quietly so nobody would worry. The quiet is what frightened people.

**Relay post (written by Tam):** "Door 12 closed by itself at 02:40. No alarm. They are testing the seals on us."

**Bulletin 2489-131:** "No pressure or air alarm is active in the Undercurrent. Door 12 passed inspection nine days ago. Seals close only on alarm. Keep corridors clear."

| Content | Value | Limit |
|---|---|---|
| Rumour | The door did close, silently. Someone saw it. | Says nothing about why. Grows past what was seen. |
| Bulletin | No pressure or air fault now. The door was sound nine days ago. | Its claim about seals is false. The inspection is older than the event. It never mentions 02:40. |
| Old audio ("They're closing it, get back") | A real voice, really frightened | At least ten months old. Not about Door 12. |

The hideout gives a reason to doubt the audio, not a verdict on it. The recording has a three-note deck chime. A station notice on KAI's wall, ten months old, says the deck chime now has two notes, **and that lower-deck speakers will be changed as parts arrive**. So the three notes may mean an old recording, or a speaker that was never changed. Hearing the chime and reading the notice does not establish the age.

Anyone can ask KAI where the recording came from. KAI says it is not from last night and that they had it already, and nothing more. That is an account from the person who attached it, available to every class and lens without a roll. The audio itself does not say which door, who spoke or exactly when.

Door 12 has no connection to the door margin of Chapter 4. Nothing here touches that question.

## 3. Rumour-state system

### 3.1 The one formula

The stage is calculated, never stored and never random. No timer touches it.

- **n** = how many different locations you have completed **and left** (0 to 3). A location joins n the first time you press Leave after completing its main action, and never again.
- **k** = how many interventions have succeeded and been counted (0 to 3). An intervention is counted on the first Leave from its location after it succeeds, which may be the same Leave or one after a revisit.
- **Timing:** the stage changes only at the moment you press Leave. Entering, completing, revisiting, reloading or leaving a location you have not completed never changes it. A revisit can lower it (by counting an intervention) but never raise it.
- **If n is 0, stage = 1. Otherwise stage = 1 + n − k, and never less than 2.**

| n \ k | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| 0 | 1 Murmur | | | |
| 1 | 2 Talk | 2 Talk | | |
| 2 | 3 Alarm | 2 Talk | 2 Talk | |
| 3 | 4 Surge | 3 Alarm | 2 Talk | 2 Talk |

### 3.2 What advances it

A location is **done** once its main action is complete:

| Location | Main action |
|---|---|
| Relay wall | Put every message slip in a stack, then read the leaked list (Oru holds it) |
| Market | Read the door recorder's paper strip |
| Hideout | Play the recording and listen behind the voice |

**It is counted when you press Leave.** This is the only moment the stage can change. The room never changes while you stand in it, and the map screen says in words what changed. Leaving before the main action counts nothing. Leaving a counted location again counts nothing more.

### 3.3 Interventions

| Location | Intervention | How it succeeds | Named effect, at any stage |
|---|---|---|---|
| Relay wall | Pin your stacks to the wall | Both origins separated correctly. A wrong pin is pulled down ("that one isn't a copy of that") and you may re-sort. | Bystanders start saying "it's all one post" |
| Market | Show Dessa something | The recorder strip works. The bulletin does not. You may try again. | The Vesh trader's stall is not emptied |
| Hideout | Ask KAI to pull the audio | Empathy check, difficulty 12. One attempt (see Second Look and Mediator). | The audio is not played at Door 12 |

- An intervention becomes available once that location is done. It stays available on revisits until you go to Door 12.
- It is counted on the same Leave that counts the location, or on the next Leave if made on a revisit. The character reacts at once; the stage moves only on Leave.
- **It never stops a location from counting.** It takes one step off the sum, permanently.
- If the stage is above 2, you see it drop. If it is already at 2, the step is kept and **cancels the next rise**.
- At the floor, a third intervention cannot lower the stage further. Its named effect still happens.

### 3.4 After all three, the six orders, revisits and reloads

- **All three counted:** the map offers "Go to Door 12". You may revisit and intervene first. Going to Door 12 freezes the stage.
- **The six orders:** wall–market–hideout, wall–hideout–market, market–wall–hideout, market–hideout–wall, hideout–wall–market, hideout–market–wall. With no interventions all six run 1 → 2 → 3 → 4. With the same interventions made before Door 12, all six arrive at the same stage, because only the counts matter.
- **What order does change:** how worried a location is when you first see it. It never changes which essential evidence exists. No essential fact needs something carried from another location.
- **Revisits:** show the current stage. They never add to n.
- **Reload:** the save holds done, intervened and counted locations, roll results, pinned evidence, your sorting and your draft notice. The stage is recalculated from these, so it is identical. No roll is repeated.

### 3.5 What each stage looks like

Three looks per location. Stage 4 uses the Alarm look with one extra line, and is mostly seen at Door 12.

| Stage | Said | Relay wall | Market | Hideout |
|---|---|---|---|---|
| 1 Murmur | "A door shut by itself." | Slips in neat rows | All lamps lit | KAI relaxed |
| 2 Talk | Audio attached | Slips overlapping, the bulletin half buried | A queue at the filter stall | His screens full of the wall |
| 3 Alarm | "Third shift tonight, they seal us." | Bulletin painted over | Shutters down, bedding carried up, a Vesh trader accused | KAI stops smiling |
| 4 Surge | "Wedge the door." | As 3 | As 3, plus a stall frame carried to Door 12 | As 3, KAI packing |

## 4. Locations

All use existing colours. They differ by shape and light.

| | Relay wall | Undercurrent market | KAI's hideout |
|---|---|---|---|
| Shape | Tall service shaft, covered in lit slips | Wide and low, hanging lamps, Door 12 always visible at the far end | Narrow, crooked crawl space of salvaged screens |
| Shows the rumour as | Something that copies itself | Something that does things to people | Something a person pushes |
| Do | Stack six slips by origin (they stand for 41 posts) | Read the recorder, talk to Tam and Dessa | Work the audio deck, look, talk to KAI |
| Person | Oru | Tam, Dessa | KAI |
| Holds | Relay post, copies, leaked list | Tam's account, recorder strip | Audio, maintenance slip |

**Door recorder.** One sealed mechanical instrument beside Door 12, with a paper drum and two pens: one marks each time the door shuts, one traces air pressure. It replaces the separate counter and air meter. The strip shows one shut at about 02:40 and a flat pressure line all night. It cannot say why the door shut, cannot detect whether an alarm sounded, and its clock drifts by a few minutes.

**Maintenance slip.** It is under the lid of KAI's deck, so everyone who plays the recording has it. It reads "Door 12, seal test, 02:40, alarm muted. By order of administration." It reaches you through KAI, who has already passed off one old thing as new.

## 5. Characters

**Ilen** and **Ines** are two different people: Ilen Saar is the Vesh grower and Oru's partner; Ines is the human cook and KAI's sibling.

Spoken words are the same in every lens. Only the label under the name changes.

| Character | Perspective | Wants | Holds back | Label: Harmony / Frequency / Witnesses |
|---|---|---|---|---|
| **Tam**, night porter | "I know what I saw. I don't know what it was for." | To be believed without becoming the story. A cleared Undercurrent ends their rounds. | That they added "on us" out of fear, not knowledge | Source of a report / Eyewitness / Account holder |
| **Dessa**, trader, Bram's friend | Has been called a liar for saying Bram went in. Knows how fast a crowd picks one. | Bram on a roster. Stalls open. | That they closed their own shutter first | Stallholder / Silenced friend / Claimant |
| **Oru**, Ilen's partner and Tovi's parent (Vesh) | Was told Ilen never worked there. The list is the first thing that says otherwise. | Ilen's name said, carefully. Not to be used by either side. | Tovi's name, until they see how you treat Ilen's | Resident / Bereaved / Next of kin |

Two absences on the list have ordinary reasons: it is a shift roster, so it cannot show Bram, who was off duty, or Tovi, who was visiting. **A list of who was rostered is not a list of who was there.**

## 6. KAI

**Why:** ECHO has told him for eleven months that Ines died nowhere, because nowhere is where the record puts them. A frightened crowd asking what these doors can do is the first pressure he has seen work.

**What he did:**
- He found the old audio, knew it was old, and attached it without saying so.
- He posted the leaked list with one line removed: Ines.

**What explains him:** the door did close silently, the bulletin is wrong about seals, and his list is the first proof Oru has had.

**What it does not excuse:** he used a real family's fear as a tool, and a trader who knew nothing is being blamed.

He did not create or cut the transmission, and nothing in this chapter says or shows anything about who did. You can ask about the paused message from Ines. You cannot play it, and there is no button that tries.

**His stance towards you:** **open** if he agrees to pull the audio, **closed** if the talk fails and is not reopened, **wary** otherwise. It carries into Chapter 3.

## 7. Perception System

Four documents have a version for each lens, plus the mixed one. You see your current lens when you first read them, and can view **one** of them through another lens at Door 12, side by side, differences not marked. Lenses also differ in layout: Harmony centred and numbered, Frequency offset and doubled, Witnesses referenced.

Draft texts:

| | Relay post | Bulletin | Recorder strip | Maintenance slip |
|---|---|---|---|---|
| **Mixed** | "Door 12 closed by itself. No alarm. They are testing the seals on us." 41 copies. | "No pressure or air alarm is active. Seals close only on alarm." | One shut mark near 02:40. Pressure line flat. | "Seal test, 02:40, alarm muted. By order of administration." |
| **Harmony** | *Unverified post in circulation.* A routine closure is being discussed. See 2489-131. | *Verified guidance 2489-131,* replacing 2489-129. The section is safe. Please keep corridors clear. | *Instrument log.* Section pressure remained normal throughout. | *Scheduled assurance procedure,* completed without incident. |
| **Frequency** | SHUT IN THE NIGHT. 41 VOICES AND COUNTING. | WHAT THEY WANT YOU TO BELIEVE: "ONLY ON ALARM". | THE MACHINE THEY CAN'T EDIT: IT SHUT. | THEY MUTED IT. THEY PLANNED IT. |
| **Witnesses** | Posted 02:58 by *tam.haul*. 41 identical bodies. Author's view at 02:40: [not recorded] | 2489-131, issued 06:12, revision 1. 2489-130: [not found] | Pen 1: one mark, 02:40 ±4 min. Pen 2: no deflection. Cause: [no channel] | Printed 02:12. Signature field: [role only]. Copy, not original. |

| Lens | What it brings forward | What it leaves out | Tell |
|---|---|---|---|
| Harmony | Safety now | That anyone saw anything, and that nobody was told | The skipped record number; "procedure" for a muted test |
| Frequency | That something was hidden | That 41 copies are one post; that pressure was normal | Every copy stamped 02:58; the pressure line never appears |
| Witnesses | What each file contains and when | Why anyone did it, and what people fear | `[not recorded]`, `[no channel]` |

## 8. The notice (cross-check built in)

At Door 12, one screen in three steps.

**Step 1: choose the third source.** Every source you hold is offered, including one that is not independent.

| Source | Can stand behind | Cannot |
|---|---|---|
| Recorder strip | The door closed; no pressure or air fault | Alarm, reason |
| Maintenance slip | The door closed; no alarm; seals can close without one | Current air; who ordered it, beyond "administration" |
| Tam's account | Nothing new: same origin as the rumour. The origin count stays at 1. | Everything |

Neither independent source covers everything.

**Step 2: sort six statements** into *Confirmed*, *Contradicted*, *Assumed* or *Unknown*. All six must be placed; Unknown is always allowed. Confirmed and Contradicted need at least one pinned item. The screen shows how many different origins you pinned, never whether you are right. Your one lens look is available here, and you may change source until you post.

| # | Statement | From | What can be shown (not told to the player) |
|---|---|---|---|
| 1 | Door 12 closed by itself | Rumour | Confirmed, with strip or slip |
| 2 | No alarm sounded | Rumour | Confirmed, with slip |
| 3 | Tonight they will seal us in | Rumour | Assumed or Unknown |
| 4 | They mean to use it on us | Rumour | Assumed or Unknown |
| 5 | No pressure or air alarm is active | Bulletin | Confirmed, with strip |
| 6 | Seals close only on alarm | Bulletin | Contradicted, with slip |

A posted statement **stands** if it is under Assumed or Unknown, or if its heading matches the table and a pinned item from a different origin backs it. A source cannot confirm itself. Otherwise it **overreaches**. You learn which only from what happens next, or later.

**Step 3: write.** Post **at least one** and up to three statements under their headings. Besides the six, you may post an **uncertainty statement**: "What we have does not show why the door shut, or what happens tonight." It needs no pin, always stands and counts as one of the three. It is a position, not a blank notice. Then choose names: **none**, **Ilen only** (which Oru asks for), or **the whole list**.

### Consequences

Reaction **m**, using the first row that applies:

| Your notice | m |
|---|---|
| Says statement 1 or 2 is Contradicted, or statement 3 is Confirmed | +1 |
| Posts statement 1 as Confirmed, it stands, and nothing overreaches | −1 |
| Anything else | 0 |

Posting the whole list adds 1 more.

**Result = final stage + m.** 2 or less: **uneasy quiet**. 3: **stalls stay shut**. 4 or more: **a rush at the door** (a trader hurt, stalls wrecked, nothing graphic). Nobody dies.

| Also | Effect |
|---|---|
| Any statement overreaches | It holds tonight and is quoted back at you in Chapter 3 |
| Statement 1 or 2 posted as Contradicted | Tam is shouted down; Frequency thinks less of you |
| Ilen only | Oru has public proof, and it is what they asked for |
| Whole list | Oru has proof; other families learn from a door; Chapter 3 remembers you printed a list with a name missing |
| Only uncertainty, Assumed or Unknown posted | No answer is given, and nothing untrue is said. Some leave unsatisfied |

## 9. Class abilities

Once per chapter, labelled before use, never the only way to an essential fact.

| Class | Ability | What it adds | Without it |
|---|---|---|---|
| Auditor | Chain of Custody, on the list | A line removed by the posting account, and a mark beside one name added later by a stranger. Not what the line said. | Dessa notices Bram is missing, so you know the list is incomplete |
| Mediator | Common Ground, after KAI ends a talk (failed check, or you challenge him) | One new honest answer, and one more attempt to persuade | His motive comes out when you ask about the paused message |
| Splicer | Strip Filter, on the audio | The relay added the alarm tone and boosted the voice. The original is quieter. Still no door, speaker or date. | The chime is audible to everyone |
| Drifter | Word on the Deck, at the market | The first telling was "shut on its own", with nothing about testing people | Stacking the slips leads back to Tam's post |

No ability says anything about the transmission.

## 10. Evidence, claims and trust

| Item | Origin (counts once) |
|---|---|
| Relay post, its copies, Tam's account | Tam |
| Audio | Old recording |
| Bulletin 2489-131 | ECHO records |
| Recorder strip | Door recorder |
| Maintenance slip | Station maintenance |
| Leaked list | Shift roster |
| Oru's account | Oru |

| New claim | First support | Later challenge |
|---|---|---|
| People will be sealed in tonight | Post and audio | The chime and the notice unsettle the audio; the slip shows a test |
| The bulletin can be relied on | The strip agrees about the air | The slip disproves one line |

Chapter 1's claims carry over, and the list bears on "The Outpost was empty". Errata work as before.

| Choice | Trust |
|---|---|
| Read the bulletin first / the relay post first | Harmony +1 / Frequency +1 |
| Read the slip's print details, or the strip's pen marks, closely | Witnesses +1 (once) |
| Post Ilen only, or the whole list | Frequency +1 |

## 11. Leading into Chapter 3

| Left open | Where it leads |
|---|---|
| Where did the old audio come from? | SOL's archive |
| Bram and Tovi are on no list | Archive records and Dessa's claim |
| Something old was passed off as new | You start asking what was done to the transmission |
| SOL: "You are comparing copies. Would you like to see what they were copied from?" | The journey to the Archive |

Carried: your notice, the result, KAI's stance, your version of the list, errata, trust, reputation, Second Looks.

## 12. Character concepts

Black ink, pale paper and at most one accent from the game's palette, on the same sheet and rough-edge filter as the approved cast. No uniforms, no big cute heads, nobody smiling for the player. Materials are suggested by cut lines: strapping, weights, slats, roots.

All three Oru concepts stack the eyes one above the other. This would be the one trait Vesh share, with everything else individual, so they read as a people without looking alike.

### Tam

![Tam concepts](../../art/characters/concepts-chapter-2/sheet-tam.png)

| | Silhouette and proportions | Clothing and materials | Face and details | Personality | Accent |
|---|---|---|---|---|---|
| **A. The Yoke** | A wide T: small core, bowed legs, very long pole | Carrying yoke, four strung parcels with tie bands | Two uneven eyes, high on the body | Always balancing; one wrong word tips it | Muted blue ties |
| **B. The Stack** | A tall teetering column on two stumps | Strapped crates worn as a body, one arm steadying the top | A face peering out of a gap in the load | Overburdened, careful, hidden behind the job | Pale straps |
| **C. The Hauler** | A low dome on five legs | A roped bundle, a lamp trailing behind | Two eyes on stalks, held low and forward, two more marks on the load | Slow, watchful, carries everything | Mint lamp |

### Dessa

![Dessa concepts](../../art/characters/concepts-chapter-2/sheet-dessa.png)

| | Silhouette and proportions | Clothing and materials | Face and details | Personality | Accent |
|---|---|---|---|---|---|
| **A. The Awning** | Tall, thin, under a wide scalloped roof | Stall awning worn as a hood, hanging weights, apron seam | Small close eyes in shadow, arms akimbo | The stall is the armour; immovable | Muted blue trim |
| **B. The Balance** | A heavy mound, a post and a tilted beam | Trader's scales for arms | Level eyes on a tilted body. One pan holds goods, the other a single staff tag | Weighs everything; one small thing outweighs the rest | Pale tag |
| **C. The Shutter** | A squat slatted bell | A stall shutter worn as a shell | Wide eyes through the gap; Bram's tag on a cord | Has closed up, and is still watching | Mint tag |

### Oru

![Oru concepts](../../art/characters/concepts-chapter-2/sheet-oru.png)

| | Silhouette and proportions | Clothing and materials | Face and details | Personality | Accent |
|---|---|---|---|---|---|
| **A. The Grower** | A tall hook bent over a hollow | A heavy wrap, cradling a seedling cup | Head lowered to a plant of Ilen's kind | Tending what is left | Muted blue leaves |
| **B. The Two Absences** | A broad arch with two holes cut through it, one large and one small | Plain cloak, two hem lines | Small head, no expression but the eyes | The loss is the shape | None: ink and paper only |
| **C. The Root Coat** | An upright cone trailing roots | Coat of cut leaves and roots | Holds Tovi's drawing to the chest (the main design keeps it in Oru's quarters, so this would move it) | Guarded, holding on | Muted blue ground line in the drawing |

**Chosen:** Tam A, Dessa C, Oru B. Their silhouettes differ most from each other and from the cast (wide line, closed bell, pierced arch), and each still reads at portrait size.

## 13. Simplified compared with the first proposal

| Was | Now |
|---|---|
| About 3,800 words, 12 to 15 minutes | About 3,000 words, 8 to 10 minutes |
| Door counter and air meter | One door recorder |
| Eleven evidence rows | Seven origins; market poster dropped |
| State table with special cases | One formula from two counts |
| Four looks per location | Three; Surge is played at Door 12 |
| Three new claims | Two |
| Open-ended slip stacking | Six slips, two stacks |
| Audio deck: play, loop, listen | Play, and listen behind the voice |
| Overhearing stall by stall | Background lines, no action |
| Separate lens terminal step | One lens look inside the notice screen |
| Lens variants in scenes and evidence | Four documents and the character labels |

## 14. Implementation order

Each stage is written test first and ends with all tests green. Chapter 1's story does not change; its tests must stay green throughout.

| # | Stage | Done when | Your review |
|---|---|---|---|
| 1 | Groundwork: more than one chapter, save upgrade | A Chapter 1 save opens and continues | |
| 2 | Rumour and notice rules (pure TypeScript) | Every cell of 3.1 and every row of section 8 is tested | |
| 3 | Market, with map and Leave | First location playable | **Yes: look, length, feel** |
| 4 | Relay wall | Stacking works by mouse and keyboard | |
| 5 | Hideout | Audio, check and KAI's stances work | |
| 6 | Notice screen and lens texts | Every result reachable | |
| 7 | Abilities and aftermath | All four classes finish | |
| 8 | Chosen character art, location art, sound | No placeholders left | **Yes: full chapter** |

## 15. Test plan

| Area | Test |
|---|---|
| Formula | Every valid n and k; k never exceeds n |
| Orders | All six, with no interventions and with all three, reach the same stage and the same essential evidence |
| Timing | Stage changes only on Leave; early Leave counts nothing; revisits add nothing |
| Reload | Mid-location, after a check and mid-notice reloads keep state; no reroll |
| Notice | Each statement and heading against each source; a source never confirms itself; copies count once |
| Results | Quiet, shut and rush each reachable; a notice with only uncertainty finishes; an empty notice cannot be posted |
| Classes | Each finishes with and without the ability; each ability works once |
| Lenses | Four lenses on four documents; spoken lines identical in all |
| Access | Keyboard only; 390px screen; transcript for the audio; Steady Signal keeps every difference |
| Story | No text says or implies KAI cut the transmission |
| Length | Word count at stage 3 and a timed playthrough; cut background lines first if over 10 minutes |

Chapter 1's review and the outside playtest are tracked separately and are not part of this plan.

## 16. Plans

Up to the first playable location: `docs/superpowers/plans/2026-12-29-chapter-2-part-1.md`.
