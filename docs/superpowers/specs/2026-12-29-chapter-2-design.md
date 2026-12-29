# Chapter 2, "Noise": design (proposed, awaiting approval)

Builds on `docs/GAME_DESIGN_DOCUMENT.md`. **Contains spoilers.** Nothing here is built.

Chosen shape: **B, an open place**, with the changing rumour from A.

Items marked **[new]** go beyond the approved design and need a yes.

## 0. The chapter in one paragraph

A door in the Undercurrent closed by itself last night, with no alarm. That much is true. By the time you arrive it is becoming "tonight they seal us in". ECHO's verified bulletin says doors cannot close without an alarm, which is wrong, and that there is no fire or air fault, which is right. You explore three places in any order while the story grows, then write the notice that goes up at Door 12. KAI has been feeding the rumour, for a reason you can understand.

## 1. Story and interaction sequence

| Step | What happens | What the player does |
|---|---|---|
| 1. Arrival | Lift down from the Atrium. The relay post and the bulletin reach your handheld together. | Read both. Take a first position on three claims (section 6). |
| 2. Explore | Relay wall, market and KAI's hideout, any order. Each has its own action, not only talk. | Sort, listen, read instruments, show evidence to people. |
| 3. The rumour moves | It steps up each time you finish a location for the first time. | Revisit, intervene, or press on. |
| 4. The crowd | Once all three are finished, people gather at Door 12. | Nothing is timed. |
| 5. Cross-check | Three sources, side by side. You sort what they say and write a notice. | Section 7. |
| 6. Aftermath | The Undercurrent reacts to your notice and to how far the rumour got. | See the result, revisit claims, print errata. |
| 7. Hook | A message from SOL. | Leave for the Archive (Chapter 3). |

A location is **finished** once you have done its main action. You can leave before that without moving the rumour.

## 2. The rumour and the bulletin

**The relay post:** "Door 12 closed by itself at 02:40. No alarm. They are testing the seals on us."

**Verified bulletin 2489-131:** "No fire, pressure or air alarm is active in the Undercurrent. Door 12 passed inspection nine days ago. Seals close only on alarm. Keep corridors clear."

| Statement | What is really so | How it can be known |
|---|---|---|
| Door 12 closed last night | True | Porter, market counter, maintenance slip |
| No alarm sounded | True | Porter, maintenance slip |
| Seals close only on alarm | **False:** a maintenance command closes them silently | Maintenance slip against the bulletin |
| No fire or air fault now | True | Air meter at the market, bulletin |
| Door 12 passed inspection | True, but before last night | Bulletin, its own date |
| It was a test | True: a quiet seal test ordered by "administration" | Maintenance slip |
| Tonight people will be sealed in | Unsupported | Nothing supports it |
| The audio is from last night | False: it is at least ten months old | Old station chime in the background |
| Why the test was run quietly | Unknown | No evidence settles it |

The door ran a test after the transmission appeared. ECHO ran it quietly so that nobody would worry, and the quiet is what frightened people.

### Rumour states

| State | What is being said | World | Trigger |
|---|---|---|---|
| 1. Murmur | "A door shut by itself." | Ordinary trade, a few people looking up at Door 12 | Arrival |
| 2. Talk | Audio attached: "They're closing it, get back." | Queue at the filter stall, posts copied on the wall | First location finished |
| 3. Alarm | "Third shift tonight, they seal the Undercurrent." | Shutters down, bedding carried upward, a Vesh trader accused of knowing in advance | Second location finished |
| 4. Surge | "Wedge the door. Now." | A stall frame jammed into Door 12, so it could not close in a real fire | Third location finished |

**Interventions** (one per location, each can fail or be skipped):

| Where | Intervention | Effect | What survives |
|---|---|---|---|
| Relay wall | Pin your sorted sources: "41 posts, 2 origins" | One state lower | Screenshots of the unsorted wall |
| Market | Show the counter or air meter to the trader everyone listens to | One state lower | "Then why did it close?" |
| Hideout | Persuade KAI to pull the audio (check) | One state lower | Copies already passed on |

After the first step the rumour never drops below state 2. It can be slowed and reshaped, not switched off. Finishing order changes who you find in which mood, never which essential evidence exists.

**No timer.** Only finishing a location moves the rumour, so reading slowly or looking around costs nothing.

## 3. Three locations

All use the existing colours. They differ by shape, light and movement.

### Relay wall
- **Looks:** tall and vertical, a service shaft covered floor to ceiling in lit message slips. The crowding is the point.
- **Perspective:** the rumour as a thing that copies itself.
- **Do:** pick up slips and stack those that share an origin (mouse, or "put with" by keyboard). The wall does not tell you whether you are right.
- **Changes:** more slips each state, older ones buried; by state 3 someone has painted over the bulletin; by state 4 slips are torn down and reposted from memory, wording harsher.
- **People:** Oru, reading the leaked list.
- **Holds:** relay post, copies, leaked list.

### Undercurrent market
- **Looks:** wide and low, stalls under hanging lamps, Door 12 at the far end so you always see it.
- **Perspective:** what the rumour does to people.
- **Do:** move between stalls to overhear, read the hand-wound door counter and the air meter, show evidence to traders.
- **Changes:** lamps go out stall by stall, shutters drop, the queue lengthens, the accused trader's stall is emptied.
- **People:** the porter who saw the door close **[new: Tam]**, a trader who was Bram's friend **[new: Dessa]**.
- **Holds:** porter's account, door counter, air meter.

### KAI's hideout
- **Looks:** narrow and crooked, a crawl space of salvaged screens and cable, one cup, one player with a paused message.
- **Perspective:** the person pushing it, and why.
- **Do:** run the audio deck (play, loop a section, listen to the background), look around, show KAI what you found.
- **Changes:** his screens follow the wall, so you see him watching it grow; at state 3 he stops smiling; at state 4 he is packing.
- **People:** KAI.
- **Holds:** audio, maintenance slip, KAI's account.

The paused message is Ines's. You can ask about it. You cannot play it, and the game offers no button that tries.

## 4. KAI

**Why he does it:** ECHO has told him for eleven months that Ines died nowhere, because nowhere is where the record puts them. A frightened crowd asking "what can these doors do?" is the first pressure he has seen work.

**What he did [new]:**
- He did not make the audio. He found it, knew it was old, and attached it without saying so.
- He posted the leaked shift list with one line removed: Ines.

**What can be said for him:** the door did close silently, the bulletin is wrong about seals, and his list is the first proof Oru has had.

**What cannot:** he used a real family's fear as a tool, an innocent trader is being blamed, and he protected his own dead from the exposure he gave everyone else's.

Nobody in the story tells you which weighs more. KAI's stance towards you ends as **open**, **wary** or **closed**, and carries into Chapter 3.

Nothing in this chapter says or shows that KAI cut the transmission.

## 5. Class abilities

Each works once in the chapter, is labelled before use, and gives another way in, never the only way.

| Class | Ability | Where | What it adds | How others reach the essential fact |
|---|---|---|---|---|
| Auditor | Chain of Custody | Leaked list | Edit history: one line removed by the account that posted it; a mark beside one name added later by a stranger | Dessa notices Bram is missing, so the list is known to be incomplete |
| Mediator | Common Ground | KAI, after he ends a talk (a failed roll, or you challenge him) | The talk reopens with one new honest answer | KAI's account of his motive can also come from showing him the list |
| Splicer | Strip Filter | Audio | Removes the relay's added alarm tone and boost. The chime is clear. It still cannot say which door, who spoke or exactly when | Play the audio to Dessa, who knows the old chime |
| Drifter | Word on the Deck | Anyone at the market | The first telling was "Door 12 shut on its own", with nothing about testing people | Stacking slips correctly leads back to Tam |

The Auditor trace shows that a line was removed, not what it said.

## 6. Evidence and sources

| Item | Origin (counts once) | Bears on |
|---|---|---|
| Relay post | Tam | Door closed: supports |
| Copies on the wall (several) | Tam | Nothing new |
| Tam's account in person | Tam | Door closed: supports. No mention of a test |
| Audio | Old recording | Looks like it supports "sealing tonight"; examined, does not |
| Bulletin 2489-131 | ECHO records | No fault: supports |
| Market poster quoting the bulletin | ECHO records | Nothing new |
| Door counter | Market counter (mechanical, not networked) | Door closed: supports. Clock drifts, cannot say why |
| Air meter | Market meter | No fault: supports |
| Maintenance slip | Station maintenance | Silent test: contradicts "only on alarm" |
| Leaked shift list | Shift roster | Contradicts "the Outpost was empty"; incomplete |
| Oru's account | Oru | Ilen worked nights there |

The trap is that the relay post, forty copies of it and Tam telling you to your face are **one source**.

### New claims and their reversals

| Claim | First support | Later challenge |
|---|---|---|
| People will be sealed in tonight | Post and audio | The chime; the slip shows a test |
| The bulletin can be relied on | Air meter agrees | The slip disproves one line |
| The list shows who was there | Names Ilen; Oru confirms | Bram and Tovi are not on it |

Chapter 1's three claims carry over, and the list bears on them.

## 7. First cross-check: "What goes on the door"

At Door 12, with the crowd waiting, three sources stand side by side: **the rumour**, **the bulletin**, and **one independent source you choose** from those you have (counter, air meter or maintenance slip).

1. **Break them apart.** Each source is split into single statements.
2. **Weigh them.** Put each statement under *Confirmed*, *Contradicted*, *Assumed* or *Unknown*, and pin the evidence you rely on. The game shows how many different origins you pinned, whether or not they are relevant. It never says you are right.
3. **Look again, once.** View one item through another lens, side by side, differences not marked. This is the design's cross-check terminal (section 6.5), placed inside the sequence **[new placement]**.
4. **Write the notice.** Choose up to three statements and the heading each is posted under.
5. **Post it.** People answer what you wrote.

| If your notice | What happens |
|---|---|
| Says what is true in the rumour as well as what is not | Those who saw the door listen |
| Repeats the bulletin whole | Calm at first, until someone who saw the door calls it a lie |
| Calls the whole rumour false | Tam is shouted down, and Frequency thinks less of you |
| States an assumption as fact | It holds tonight, and comes back against you in Chapter 3 |
| Includes names from the list | Oru gets public proof; other families learn from a door |
| Says "we do not know why" | Some leave unsatisfied, and nobody can fault it |

No notice is the right one. The outcome combines the notice with the rumour state: **uneasy quiet**, **stalls stay shut**, or **a rush at the door** (a trader hurt and stalls wrecked, nothing graphic). Nobody dies in any outcome.

## 8. Connection to Chapter 3

| Left open | Where it leads |
|---|---|
| Where did the old audio come from? | SOL's archive |
| The list omits Bram and Tovi | Archive roster and Dessa's claim |
| Something old was passed off as new | You start asking what was done to the transmission |
| SOL's message: "You are comparing copies. Would you like to see what they were copied from?" | The journey to the Archive |

Carried forward: your notice's statements, the outcome, KAI's stance, which version of the list you hold, errata, trust, reputation and Second Looks.

## 9. Testing criteria

- All six orders of the three locations finish the chapter, with the same essential evidence.
- Each rumour state appears, each intervention lowers one state, and nothing drops below 2.
- Revisiting never advances the rumour. Reload keeps the state and never rerolls.
- All four classes finish with and without using the ability; each works once.
- Copies from one origin always count once.
- Every outcome is reachable; an empty or "all unknown" notice still finishes.
- Sorting slips, the audio deck and the cross-check work by keyboard alone and on a 390px screen.
- The audio has a text transcript saying what each version contains. Sound is never needed.
- Steady signal stills movement and keeps every change between states visible.
- No text anywhere in the chapter states that KAI cut the transmission.
- A Chapter 1 save continues into Chapter 2.
- One person other than you plays it and can say which things they knew and which they assumed.

## 10. Scope

| Part | Size |
|---|---|
| Words, including state and lens variants | About 3,800. The design budgeted 2,200 |
| Play time | 12 to 15 minutes. The design budgeted 8 |
| New scenes | 3 locations, each with 3 or 4 states |
| New characters to draw | Oru, Tam, Dessa (KAI is approved) |
| New interactions | Slip sorting, audio deck, show-evidence, cross-check |
| Groundwork | The game handles one chapter only today: chapters, saves and the chapter-end screen need to support more |

**If it must be smaller** (about 3,000 words): drop the lens swap to a single item, give each location 3 states, and fold the air meter into the door counter.

**Build order:** groundwork; rumour rules and tests; market; relay wall; hideout; abilities; cross-check; art. You review after the first playable location and again at the end.

## 11. Decisions for you

1. KAI's two actions (section 4).
2. The full size, or the smaller version (section 10).
3. New characters Tam and Dessa, and drawings for them and Oru, which you would choose from options.
4. The cross-check terminal living inside "What goes on the door".

Chapter 1 still needs your review and a playtest by another person (design section 14).
