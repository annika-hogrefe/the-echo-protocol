import type { Variant } from '../engine/lens';
import type { Chapter, Node } from './types';

/** What each document says in each view. The board keeps the full wording for everyone. */
const post: Variant<string> = {
  mixed: 'The relay post: “Door 12 closed by itself at 02:40. No alarm. They are testing the seals on us.” It has 41 copies.',
  harmony: 'Unverified post in circulation. A routine closure is being discussed. See 2489-131.',
  frequency: 'SHUT IN THE NIGHT. 41 VOICES AND COUNTING. “Door 12 closed by itself. No alarm. They are testing the seals on us.”',
  witnesses: 'Posted 02:58 by tam.haul. 41 identical bodies. “Door 12 closed by itself at 02:40. No alarm. They are testing the seals on us.” Author’s view at 02:40: [not recorded]',
};
const bulletin: Variant<string> = {
  mixed: 'ECHO’s bulletin 2489-131: “No pressure or air alarm is active in the Undercurrent. Door 12 passed inspection nine days ago. Seals close only on alarm. Keep corridors clear.”',
  harmony: 'Verified guidance 2489-131, replacing 2489-129. The section is safe. Seals close only on alarm. Please keep corridors clear.',
  frequency: 'WHAT THEY WANT YOU TO BELIEVE: “ONLY ON ALARM”.',
  witnesses: '2489-131, issued 06:12, revision 1. 2489-130: [not found]. Text: no active alarm; inspection nine days old; “Seals close only on alarm.”',
};
const then = (text: Variant<string>, more: string): Variant<string> =>
  Object.fromEntries(Object.entries(text).map(([lens, t]) => [lens, `${t} ${more}`])) as Variant<string>;
const asked = 'Two new questions are on your evidence board.';

const keep = (id: string) => [{ type: 'collect' as const, evidenceId: id }, { type: 'examine' as const, evidenceId: id }];
const lookAround = (id: string) => ({ id, label: { mixed: 'Look around' }, next: null, effects: [{ type: 'go' as const, place: 'map' }] });

const spent = { type: 'flag' as const, flag: 'ability-used' };

const nodes: Node[] = [
  {
    id: 'arrival', speaker: 'narrator',
    narration: { mixed: 'The lift opens onto the Undercurrent. Two things reach your handheld at once: a post that everyone down here seems to be holding, and a bulletin from ECHO. One of them will be the first thing you know.' },
    choices: [
      { id: 'arrival.readPost', label: { mixed: 'Read the relay post' }, next: 'arrival.post',
        effects: [...keep('ev.relayPost'), { type: 'trust', faction: 'frequency', amount: 1 }] },
      { id: 'arrival.readBulletin', label: { mixed: 'Read the bulletin' }, next: 'arrival.bulletin',
        effects: [...keep('ev.bulletin'), { type: 'trust', faction: 'harmony', amount: 1 }] },
    ],
  },
  {
    id: 'arrival.post', speaker: 'narrator', narration: post,
    choices: [{ id: 'arrival.thenBulletin', label: { mixed: 'Read the bulletin' }, next: 'arrival.bulletinToo', effects: keep('ev.bulletin') }],
  },
  {
    id: 'arrival.bulletin', speaker: 'narrator', narration: bulletin,
    choices: [{ id: 'arrival.thenPost', label: { mixed: 'Read the relay post' }, next: 'arrival.postToo', effects: keep('ev.relayPost') }],
  },
  { id: 'arrival.bulletinToo', speaker: 'narrator', narration: then(bulletin, asked), choices: [lookAround('arrival.lookAfterBulletin')] },
  { id: 'arrival.postToo', speaker: 'narrator', narration: then(post, asked), choices: [lookAround('arrival.lookAfterPost')] },

  // ------------------------------------------------------------- Tam
  {
    id: 'tam', speaker: 'tam',
    narration: { mixed: 'A night porter stands with a yoke across their shoulders, four parcels swinging from it. They do not put it down to talk.' },
    says: 'New off the lift? You’ll have seen it already, then. Everyone has. Door 12, shut by itself.',
    atStage: {
      2: { says: 'It’s going round with a recording on it now. A voice, shouting. I didn’t hear any voice.',
        after: { flag: 'kai-pulled', says: 'There was a recording going round with it. That’s been taken down. People still talk as if they can hear it.' } },
      3: { says: 'Third shift tonight, they’re saying. They seal us. I never wrote tonight. I never wrote anything about tonight.' },
      4: { says: 'They want the door wedged. With what? With my frames? I never wrote tonight.' },
    },
    choices: [
      { id: 'tam.askSaw', label: { mixed: 'Ask what they saw' }, next: 'tam.saw', unless: 'got-tamAccount',
        effects: [...keep('ev.tamAccount'), { type: 'flag', flag: 'got-tamAccount' }, { type: 'flag', flag: 'met-tam' }] },
      { id: 'tam.askWrote', label: { mixed: 'Ask who wrote the post' }, next: 'tam.wrote', requires: ['got-tamAccount'] },
      { id: 'tam.leave', label: { mixed: 'Let them get on' }, next: null },
    ],
  },
  {
    id: 'tam.saw', speaker: 'tam',
    narration: { mixed: 'The parcels stop swinging while they think.' },
    says: 'I was crossing with a load. Two-forty, near enough. It came down. No horn, no lamps turning, nothing. I stood there holding four parcels, waiting to be told why. I know what I saw. I don’t know what it was for.',
    choices: [
      { id: 'tam.sawWrote', label: { mixed: 'Ask who wrote the post' }, next: 'tam.wrote' },
      { id: 'tam.sawBack', label: { mixed: 'Say something else' }, next: 'tam' },
    ],
  },
  {
    id: 'tam.wrote', speaker: 'tam',
    narration: { mixed: 'They look at the parcels instead of at you.' },
    says: 'I did. The door, that I saw. “Testing the seals on us”, the “on us”, I put that there because I was frightened, and it has travelled further than the door did. Don’t make it about me. If they clear this deck there’s nothing left to carry.',
    choices: [{ id: 'tam.wroteBack', label: { mixed: 'Say something else' }, next: 'tam' }],
  },

  // ------------------------------------------------------------- Dessa
  {
    id: 'dessa', speaker: 'dessa',
    narration: { mixed: 'A trader sits inside a stall shutter, its slats drawn round them like a shell. A staff tag hangs from a cord at their neck.' },
    says: 'Lamps are lit and the stall is open. Buy something or ask something, I don’t mind which.',
    atStage: {
      2: { says: 'There’s a queue at the filter stall since that recording went round. People buy filters when they can’t buy an answer.' },
      3: { says: 'Shutters coming down. Someone says the Vesh on the end stall knew first. Knew what? Nobody can say what.' },
      4: { says: 'They’ve pulled a stall frame off and they’re walking it to the door. That end stall is next, you watch.' },
    },
    choices: [
      { id: 'dessa.askBram', label: { mixed: 'Ask about the tag' }, next: 'dessa.bram', effects: [{ type: 'flag', flag: 'met-dessa' }] },
      { id: 'dessa.showStrip', label: { mixed: 'Show them the recorder strip' }, next: 'dessa.strip', requires: ['got-strip'], unless: 'showed-strip',
        effects: [{ type: 'flag', flag: 'showed-strip' }, { type: 'flag', flag: 'met-dessa' }, { type: 'intervene', location: 'market' }] },
      { id: 'dessa.showBulletin', label: { mixed: 'Show them the bulletin' }, next: 'dessa.bulletin', unless: 'showed-strip',
        effects: [{ type: 'flag', flag: 'met-dessa' }] },
      { id: 'dessa.askShutter', label: { mixed: 'Ask about their own shutter' }, next: 'dessa.first', requires: ['showed-strip'], unless: 'heard-shutter',
        effects: [{ type: 'flag', flag: 'heard-shutter' }] },
      { id: 'dessa.tellList', label: { mixed: 'Tell them about the list' }, next: 'dessa.list', requires: ['got-list'], unless: 'told-list',
        effects: [{ type: 'flag', flag: 'told-list' }, { type: 'flag', flag: 'met-dessa' }] },
      { id: 'ability.deck', label: { mixed: 'Word on the Deck: ask how it was first told (once)' }, next: 'dessa.deck', forClass: 'drifter', unless: 'ability-used',
        effects: [spent, { type: 'flag', flag: 'met-dessa' }] },
      { id: 'dessa.leave', label: { mixed: 'Leave them to the stall' }, next: null },
    ],
  },
  {
    id: 'dessa.bram', speaker: 'dessa',
    narration: { mixed: 'Their hand closes over the tag.' },
    says: 'Bram’s. Night medic. Off duty, and went into the Outpost to help. I said so, and I was called a liar for a month. So I know how fast this deck picks one.',
    choices: [{ id: 'dessa.bramBack', label: { mixed: 'Say something else' }, next: 'dessa' }],
  },
  {
    id: 'dessa.bulletin', speaker: 'dessa',
    narration: { mixed: 'They do not take the handheld.' },
    says: 'I’ve read it. Seals close only on alarm, it says. There was no alarm and the door shut all the same. Show me something that was there.',
    choices: [{ id: 'dessa.bulletinBack', label: { mixed: 'Try something else' }, next: 'dessa' }],
  },
  {
    id: 'dessa.strip', speaker: 'dessa',
    narration: { mixed: 'Dessa runs a thumb along the flat line, then finds the single mark.' },
    says: 'One shut. The pressure never moved. So it’s a door, not a breach. All right. I’ll say that to anyone who starts pointing at the end stall, and mine stays up.',
    atStage: {
      3: { says: 'One shut. The pressure never moved. So it’s a door, not a breach. All right. I’ll say that to the ones shouting at the end stall, and mine stays up.' },
      4: { says: 'One shut. The pressure never moved. So it’s a door, not a breach. All right. I’ll say that to the ones shouting at the end stall, and mine stays up.' },
    },
    choices: [
      { id: 'dessa.askFirst', label: { mixed: 'Ask about their own shutter' }, next: 'dessa.first', effects: [{ type: 'flag', flag: 'heard-shutter' }] },
      { id: 'dessa.stripBack', label: { mixed: 'Leave them to it' }, next: null },
    ],
  },
  {
    id: 'dessa.first', speaker: 'dessa',
    narration: { mixed: 'It takes them a moment.' },
    says: 'Me. I had mine half down before I’d finished reading. Before anyone. Don’t write that down anywhere.',
    choices: [{ id: 'dessa.firstBack', label: { mixed: 'Say nothing' }, next: null }],
  },

  {
    id: 'dessa.list', speaker: 'dessa',
    narration: { mixed: 'Their hand goes to the tag before you have finished.' },
    says: 'Is Bram on it? Teller. No? Then it isn’t everyone. Bram went in.',
    choices: [{ id: 'dessa.listBack', label: { mixed: 'Say something else' }, next: 'dessa' }],
  },
  {
    id: 'dessa.deck', speaker: 'dessa',
    narration: { mixed: 'They lower their voice to the one the stalls use.' },
    says: 'First I heard, it was “shut on its own”. Nothing about testing anybody. That came after.',
    choices: [{ id: 'dessa.deckBack', label: { mixed: 'Say something else' }, next: 'dessa' }],
  },

  // ------------------------------------------------------------- the door recorder
  {
    id: 'recorder', speaker: 'narrator',
    narration: { mixed: 'Beside Door 12 a sealed instrument ticks to itself: a paper drum behind glass, two pens resting on it, and a slot where the finished strip feeds out.' },
    choices: [
      { id: 'recorder.readStrip', label: { mixed: 'Read the paper strip' }, next: 'recorder.read', unless: 'got-strip',
        effects: [...keep('ev.strip'), { type: 'flag', flag: 'got-strip' }, { type: 'done', location: 'market' }] },
      { id: 'recorder.pens', label: { mixed: 'Look closely at the pen marks' }, next: 'recorder.marks', requires: ['got-strip'], unless: 'read-closely',
        effects: [{ type: 'flag', flag: 'read-closely' }, { type: 'trust', faction: 'witnesses', amount: 1 }] },
      { id: 'recorder.leave', label: { mixed: 'Step back' }, next: null },
    ],
  },
  {
    id: 'recorder.read', speaker: 'narrator',
    narration: {
      mixed: 'One shut mark near 02:40. The pressure line runs flat all night. It cannot say why the door shut, or whether anything should have sounded.',
      harmony: 'Instrument log. Section pressure remained normal throughout. One closure is noted near 02:40.',
      frequency: 'THE MACHINE THEY CAN’T EDIT: IT SHUT. One mark, near 02:40.',
      witnesses: 'Pen 1: one mark, 02:40 ±4 min. Pen 2: no deflection. Cause: [no channel]',
    },
    choices: [
      { id: 'recorder.readPens', label: { mixed: 'Look closely at the pen marks' }, next: 'recorder.marks', unless: 'read-closely',
        effects: [{ type: 'flag', flag: 'read-closely' }, { type: 'trust', faction: 'witnesses', amount: 1 }] },
      { id: 'recorder.readBack', label: { mixed: 'Step back' }, next: null },
    ],
  },
  {
    id: 'recorder.marks', speaker: 'narrator',
    narration: { mixed: 'The shut mark is a single clean stroke: nothing opened and closed it again. The drum’s own clock is a few minutes out, by the card taped to the glass, so “02:40” means somewhere close to it.' },
    choices: [{ id: 'recorder.marksBack', label: { mixed: 'Step back' }, next: null }],
  },
];

/** Six slips stand for every copy on the wall. Four come from Tam’s post, two quote the bulletin. */
const slips = [
  { id: 'slip.1', origin: 'tam', text: '“Door 12 closed by itself at 02:40. No alarm. They are testing the seals on us.”' },
  { id: 'slip.2', origin: 'echo-record', text: '“ECHO says seals close only on alarm. So relax, apparently.”' },
  { id: 'slip.3', origin: 'tam', text: '“door 12 shut itself!! no alarm. theyre testing the seals ON US”' },
  { id: 'slip.4', origin: 'tam', text: '“Passing on: Door 12, 02:40, no alarm, testing the seals on us. LISTEN to the recording.”' },
  { id: 'slip.5', origin: 'echo-record', text: '“From the bulletin: no pressure or air alarm is active. Keep corridors clear.”' },
  { id: 'slip.6', origin: 'tam', text: '“My neighbour says Door 12 shut on its own and they are sealing us in tonight.”' },
];

const wallNodes: Node[] = [
  {
    id: 'oru', speaker: 'oru',
    narration: { mixed: 'Someone broad stands close to the wall, two openings through their body. A folded sheet is held flat against them.' },
    says: 'Everyone came down here about the door. I came about a piece of paper.',
    choices: [
      { id: 'oru.askPaper', label: { mixed: 'Ask about the paper' }, next: 'oru.first', unless: 'slips-placed', effects: [{ type: 'flag', flag: 'met-oru' }] },
      { id: 'oru.readList', label: { mixed: 'Read the list Oru is holding' }, next: 'oru.list', requires: ['slips-placed'], unless: 'got-list',
        effects: [...keep('ev.list'), { type: 'flag', flag: 'got-list' }, { type: 'flag', flag: 'met-oru' }, { type: 'done', location: 'wall' }] },
      { id: 'oru.askWho', label: { mixed: 'Ask who they lost' }, next: 'oru.account', requires: ['got-list'], unless: 'got-oruAccount',
        effects: [...keep('ev.oruAccount'), { type: 'flag', flag: 'got-oruAccount' }] },
      { id: 'ability.custody', label: { mixed: 'Chain of Custody: check the list’s history (once)' }, next: 'oru.custody', requires: ['got-list'], forClass: 'auditor', unless: 'ability-used',
        effects: [spent, { type: 'flag', flag: 'knows-list-cut' }] },
      { id: 'oru.leave', label: { mixed: 'Leave them be' }, next: null },
    ],
  },
  {
    id: 'oru.first', speaker: 'oru',
    narration: { mixed: 'They do not unfold it.' },
    says: 'Sort what is up there first. Then I will know you read a thing before you pass it on.',
    choices: [{ id: 'oru.comeBack', label: { mixed: 'Say you will come back' }, next: null }],
  },
  {
    id: 'oru.list', speaker: 'oru',
    narration: { mixed: 'They unfold the sheet and hold it where you can read it. One line has been worn soft by a thumb: “Saar, I.”, on nights, Outpost bay.' },
    says: 'I was told Ilen never worked out there. That is Ilen, on a paper somebody else wrote.',
    choices: [
      { id: 'oru.listAsk', label: { mixed: 'Ask who they lost' }, next: 'oru.account', unless: 'got-oruAccount',
        effects: [...keep('ev.oruAccount'), { type: 'flag', flag: 'got-oruAccount' }] },
      { id: 'oru.listOn', label: { mixed: 'Say something else' }, next: 'oru' },
      { id: 'oru.listLeave', label: { mixed: 'Leave them be' }, next: null },
    ],
  },
  {
    id: 'oru.account', speaker: 'oru',
    narration: { mixed: 'They fold the sheet along its old crease.' },
    says: 'My partner. Ilen grew things, and went out on nights. If you say the name anywhere, say it carefully. I don’t want it shouted by one side or explained away by the other.',
    choices: [{ id: 'oru.accountLeave', label: { mixed: 'Leave them be' }, next: null }],
  },
  {
    id: 'oru.custody', speaker: 'oru',
    narration: { mixed: 'The account that posted the list took one line out first. Later, a different hand added a small mark beside one name. You can see that both were done, not what the line said.' },
    says: 'Somebody has been at it, then. Show me where.',
    choices: [{ id: 'oru.custodyBack', label: { mixed: 'Say something else' }, next: 'oru' }],
  },
  {
    id: 'slips', speaker: 'narrator',
    narration: { mixed: 'Six slips within reach stand for the whole wall. Put the ones that started in the same place into the same stack.' },
    choices: [
      { id: 'slips.pin', label: { mixed: 'Pin your stacks to the wall' }, next: 'slips.pinned', requires: ['slips-placed', 'got-list'], unless: 'pinned',
        effects: [{ type: 'flag', flag: 'pinned' }, { type: 'intervene', location: 'wall' }] },
      { id: 'slips.leave', label: { mixed: 'Step back' }, next: null },
    ],
  },
  {
    id: 'slips.pinned', speaker: 'narrator',
    narration: { mixed: 'Your two stacks go up side by side. Somebody reads along the long one, then the short one. “So it’s all one post,” they say, and tell the person behind them.' },
    choices: [{ id: 'slips.pinnedBack', label: { mixed: 'Step back' }, next: null }],
  },
];

const back = (id: string, label = 'Step back') => ({ id, label: { mixed: label }, next: null });
const metKai = { type: 'flag' as const, flag: 'met-kai' };
const answered = { type: 'flag' as const, flag: 'kai-answered' };

/** What the slip says in each view (design section 7). */
const slipText: Variant<string> = {
  mixed: '“Seal test, 02:40, alarm muted. By order of administration.”',
  harmony: 'Scheduled assurance procedure, completed without incident.',
  frequency: 'THEY MUTED IT. THEY PLANNED IT.',
  witnesses: 'Printed 02:12. Signature field: [role only]. Copy, not original.',
};

const hideoutNodes: Node[] = [
  {
    id: 'deck', speaker: 'narrator',
    narration: { mixed: 'An audio deck with its lid held on by tape. One recording is cued.' },
    choices: [
      { id: 'deck.play', label: { mixed: 'Play it and listen behind the voice' }, next: 'deck.heard', unless: 'got-audio',
        effects: [...keep('ev.audio'), ...keep('ev.slip'), { type: 'flag', flag: 'got-audio' }, { type: 'done', location: 'hideout' }] },
      { id: 'ability.strip', label: { mixed: 'Strip Filter: take the relay’s changes off the recording (once)' }, next: 'deck.filtered', requires: ['got-audio'], forClass: 'splicer', unless: 'ability-used',
        effects: [spent] },
      { id: 'deck.again', label: { mixed: 'Play it again' }, next: 'deck.heard', requires: ['got-audio'] },
      back('deck.leave'),
    ],
  },
  {
    id: 'deck.heard', speaker: 'narrator',
    narration: { mixed: '[three-note deck chime] A voice, close and frightened: “They’re closing it, get back.” [alarm tone, very loud] You tilt the deck to hear behind the voice, and the lid comes up. Under it is a printed slip: “Door 12, seal test, 02:40, alarm muted. By order of administration.”' },
    choices: [
      { id: 'deck.print', label: { mixed: 'Read the slip’s print details' }, next: 'deck.printed', unless: 'read-closely',
        effects: [{ type: 'flag', flag: 'read-closely' }, { type: 'trust', faction: 'witnesses', amount: 1 }] },
      back('deck.heardBack'),
    ],
  },
  {
    id: 'deck.printed', speaker: 'narrator',
    narration: { mixed: 'Printed 02:12, twenty-eight minutes before the door shut. The signature field holds a role and no name. This is a copy.' },
    choices: [back('deck.printedBack')],
  },
  {
    id: 'deck.filtered', speaker: 'narrator',
    narration: { mixed: 'The relay added the alarm tone and boosted the voice. Underneath, it is much quieter: the chime, the voice, somebody’s boots. Still no door, no speaker and no date.' },
    choices: [back('deck.filteredBack')],
  },
  {
    id: 'notice', speaker: 'narrator',
    narration: { mixed: 'A station notice, curling at the corners, stuck to the wall: “From this quarter the public deck chime has two notes. Lower-deck speakers will be changed as parts arrive.” It is dated ten months ago.' },
    choices: [
      { id: 'notice.compare', label: { mixed: 'Compare it with the recording' }, next: 'notice.compared', requires: ['got-audio'], unless: 'got-chime',
        effects: [...keep('ev.chimeNotice'), { type: 'flag', flag: 'got-chime' }] },
      back('notice.leave'),
    ],
  },
  {
    id: 'notice.compared', speaker: 'narrator',
    narration: { mixed: 'The recording has three notes. It could be from before this notice. It could also be a speaker down here that nobody has got round to.' },
    choices: [back('notice.comparedBack')],
  },
  {
    id: 'kai', speaker: 'kai',
    narration: { mixed: 'KAI sits among screens taken out of other things. On the nearest, a voice message sits paused partway. He does not get up.' },
    says: 'You’ve come about the recording. Everyone who finds this hole has.',
    atStage: {
      3: { narration: { mixed: 'KAI has stopped smiling. A voice message sits paused partway on the nearest screen.' }, says: 'Third shift tonight, they’re saying. I didn’t say tonight.' },
      4: { narration: { mixed: 'KAI is putting screens in a crate and does not stop. One, with a voice message paused partway, is still plugged in.' }, says: 'They’re carrying frames to the door. I didn’t ask for that.' },
    },
    choices: [
      { id: 'kai.askPaused', label: { mixed: 'Ask about the paused message' }, next: 'kai.paused', effects: [metKai] },
      { id: 'kai.askSource', label: { mixed: 'Ask where the recording came from' }, next: 'kai.source', requires: ['got-audio'], effects: [metKai] },
      { id: 'hideout.pull', label: { mixed: 'Ask him to pull the audio' }, next: null, requires: ['got-audio'], unless: 'kai-answered',
        check: {
          attribute: 'empathy', dc: 12,
          onSuccess: { next: 'kai.pulled', effects: [metKai, answered, { type: 'flag', flag: 'kai-pulled' }, { type: 'intervene', location: 'hideout' }] },
          onFailure: { next: 'kai.refused', effects: [metKai, answered, { type: 'flag', flag: 'kai-failed' }] },
          twenty: 'He takes it down from everywhere he posted it, while you watch.',
          one: 'He turns a screen towards you so you can see it being shared again.',
        } },
      { id: 'kai.challenge', label: { mixed: 'Challenge him' }, next: 'kai.challenged', requires: ['got-audio'], unless: 'kai-answered',
        effects: [metKai, answered, { type: 'flag', flag: 'kai-failed' }] },
      { id: 'ability.common', label: { mixed: 'Common Ground: find something you both want (once)' }, next: 'kai.common', requires: ['kai-failed'], forClass: 'mediator', unless: 'ability-used',
        effects: [spent, { type: 'flag', flag: 'kai-reopened' }] },
      { id: 'hideout.pullAgain', label: { mixed: 'Ask him once more to pull the audio' }, next: null, requires: ['kai-reopened'], unless: 'kai-pulled',
        check: {
          attribute: 'empathy', dc: 12,
          onSuccess: { next: 'kai.pulled', effects: [{ type: 'flag', flag: 'kai-pulled' }, { type: 'intervene', location: 'hideout' }] },
          onFailure: { next: 'kai.refused', effects: [] },
          twenty: 'He takes it down from everywhere he posted it, while you watch.',
          one: 'He turns a screen towards you so you can see it being shared again.',
        } },
      back('kai.leave', 'Leave him to it'),
    ],
  },
  {
    id: 'kai.paused', speaker: 'kai',
    narration: { mixed: 'He does not touch the deck.' },
    says: 'That one is from Ines. Ines cooked. ECHO says they died nowhere, because nowhere is where the record has them. Eleven months. Now a whole deck is asking what these doors can do, and it’s the first time anyone has.',
    choices: [{ id: 'kai.pausedBack', label: { mixed: 'Say something else' }, next: 'kai' }],
  },
  {
    id: 'kai.source', speaker: 'kai',
    narration: { mixed: 'He takes a long time over it.' },
    says: 'Not from last night. I had it already.',
    choices: [{ id: 'kai.sourceBack', label: { mixed: 'Say something else' }, next: 'kai' }],
  },
  {
    id: 'kai.common', speaker: 'kai',
    narration: { mixed: 'It takes him a while to look at you.' },
    says: 'All right. A post about a door gets read. A voice gets heard. I knew what it would do when I put them together.',
    choices: [{ id: 'kai.commonBack', label: { mixed: 'Say something else' }, next: 'kai' }],
  },
  {
    id: 'kai.pulled', speaker: 'kai',
    narration: { mixed: 'His hand stays over the key for a moment before he presses it.' },
    says: 'Fine. It comes down. The door’s real. It doesn’t need somebody screaming behind it.',
    choices: [back('kai.pulledBack')],
  },
  {
    id: 'kai.refused', speaker: 'kai',
    narration: { mixed: 'He turns back to his screens.' },
    says: 'No. Quiet is how they like us. It stays up.',
    choices: [back('kai.refusedBack')],
  },
  {
    id: 'kai.challenged', speaker: 'kai',
    narration: { mixed: 'He does not argue.' },
    says: 'You’ve decided what I am. Shut the hatch on your way out.',
    choices: [back('kai.challengedBack')],
  },
];

export const chapter2: Chapter = {
  slips,
  pinWrong: '“That one isn’t a copy of that,” says somebody behind you, and pulls it down.',
  nodes: Object.fromEntries([...nodes, ...wallNodes, ...hideoutNodes].map((n) => [n.id, n])),
  hotspots: [
    { id: 'tam', label: 'Tam', node: 'tam', revisit: 'tam', place: 'market' },
    { id: 'dessa', label: 'Dessa', node: 'dessa', revisit: 'dessa', place: 'market' },
    { id: 'recorder', label: 'The door recorder', node: 'recorder', revisit: 'recorder', place: 'market' },
    { id: 'slips', label: 'The message slips', node: 'slips', revisit: 'slips', place: 'wall' },
    { id: 'oru', label: 'Oru', node: 'oru', revisit: 'oru', place: 'wall' },
    { id: 'deck', label: 'The audio deck', node: 'deck', revisit: 'deck', place: 'hideout' },
    { id: 'notice', label: 'The station notice', node: 'notice', revisit: 'notice', place: 'hideout' },
    { id: 'kai', label: 'KAI', node: 'kai', revisit: 'kai', place: 'hideout' },
  ],
  opening: 'arrival',
  map: {
    grown: 'It has grown since you arrived.',
    held: 'The next rise will not take hold.',
    stages: {
      1: { name: 'Murmur', line: '“A door shut by itself.”' },
      2: { name: 'Talk', line: 'The post is going round with a recording attached.',
        after: { flag: 'kai-pulled', line: 'The post is still going round. The recording is gone from it.' } },
      3: { name: 'Alarm', line: '“Third shift tonight, they seal us.”' },
      4: { name: 'Surge', line: '“Wedge the door.”' },
    },
    places: {
      wall: { name: 'Relay wall', about: 'A service shaft covered in lit message slips.', seen: 'You have read the leaked list.', helped: 'People at the wall are saying it is all one post.',
        looks: {
          1: 'Slips hang in neat rows, all the way up the shaft.',
          2: 'Slips overlap now. The bulletin is half buried under them.',
          3: 'The bulletin has been painted over, and new slips go up on the paint.',
          4: 'The bulletin is painted over, and slips go up faster than anyone reads them.',
        } },
      market: { name: 'The market', about: 'Stalls under hanging lamps. Door 12 is at the far end.', seen: 'You have read the door recorder.', helped: 'Dessa is telling people what the strip shows.',
        looks: {
          1: 'Every lamp is lit. People buy, argue about prices, and glance at the door.',
          2: 'A queue has formed at the filter stall, and it is not moving.',
          3: 'Shutters are down. Bedding is being carried up the stairs, and somebody is shouting at the Vesh trader’s stall.',
          4: 'Shutters are down, bedding is going up the stairs, and a stall frame is being walked to Door 12.',
        } },
      hideout: { name: 'KAI’s hideout', about: 'A crawl space of salvaged screens.', seen: 'You have heard the recording.', helped: 'KAI has taken the recording down.',
        looks: {
          1: 'Screens tick over. KAI has his feet up.',
          2: 'His screens are full of the wall.',
          3: 'The screens scroll too fast to read, and KAI has stopped smiling.',
          4: 'KAI is packing screens into a crate.',
        } },
    },
  },
  items: [],
  people: [
    { id: 'tam', name: 'Tam', knownWith: 'met-tam', description: {
      mixed: 'A night porter. Saw the door shut.',
      harmony: 'Source of a report.',
      frequency: 'Eyewitness.',
      witnesses: 'Account holder.' } },
    { id: 'dessa', name: 'Dessa', knownWith: 'met-dessa', description: {
      mixed: 'A trader with a stall near Door 12.',
      harmony: 'Stallholder.',
      frequency: 'Silenced friend.',
      witnesses: 'Claimant.' } },
    { id: 'oru', name: 'Oru', knownWith: 'met-oru', description: {
      mixed: 'Vesh. Stands by the wall with a folded sheet.',
      harmony: 'Resident.',
      frequency: 'Bereaved.',
      witnesses: 'Next of kin.' } },
    { id: 'kai', name: 'KAI', knownWith: 'met-kai', description: {
      mixed: 'Keeps a crawl space full of salvaged screens.',
      harmony: 'Unlicensed relay operator.',
      frequency: 'The one who got it out.',
      witnesses: 'Source of two files.' } },
  ],
  door: {
    arrive: {
      1: 'Door 12 is shut. A dozen people wait at it, not quietly. The posting deck beside it is open: what you put there, they will read first.',
      2: 'Door 12 is shut. A dozen people wait at it, not quietly. The posting deck beside it is open: what you put there, they will read first.',
      3: 'Door 12 is shut and the stalls behind you are closing. The crowd is three deep and still talking about seals. The posting deck beside the door is open.',
      4: 'Door 12 is shut. The passage is full, somebody is carrying a stall frame, and the talk has stopped being talk. The posting deck beside the door is open.',
    },
    statements: {
      closed: { text: 'Door 12 closed by itself', from: 'rumour' },
      noAlarm: { text: 'No alarm sounded', from: 'rumour' },
      tonight: { text: 'Tonight they will seal us in', from: 'rumour' },
      onUs: { text: 'They mean to use it on us', from: 'rumour' },
      noFault: { text: 'No pressure or air alarm is active', from: 'bulletin' },
      onlyAlarm: { text: 'Seals close only on alarm', from: 'bulletin' },
    },
    audio: {
      playing: 'Someone near the back plays the recording again: “They’re closing it, get back.”',
      pulled: 'Nobody at the door has the recording to play.',
    },
    stall: {
      saved: 'At the end of the row, the Vesh trader’s stall still has its goods.',
      emptied: 'At the end of the row, the Vesh trader’s stall is being emptied.',
    },
    insufficient: 'What we have does not show why the door shut, or what happens tonight.',
    names: { none: 'Print no names', ilen: 'Print Ilen’s name only', all: 'Print the whole list' },
  },
  aftermath: {
    result: {
      quiet: 'The talk goes on, lower. People read your notice twice and go back to what they were doing. Nobody sleeps much.',
      shut: 'The stalls stay shut. Nobody is hurt, and nobody is selling. The crowd goes home by degrees, still arguing.',
      rush: 'The crowd rushes the door. A trader is hurt and two stalls are wrecked. The door does not move.',
    },
    overreach: 'Said with more certainty than your pins could carry. It holds for tonight, and people are keeping copies:',
    tam: 'Some read your notice to mean the porter made it up. Tam is shouted off the passage, and Frequency remembers who did it.',
    all: 'Oru has their proof. Other families learn theirs from a door, among strangers.',
    nothing: 'You gave them no answer, and nothing you wrote is untrue. Some of them leave unsatisfied.',
    ilen: 'Oru reads the one name, then reads it again. It is public now. They find you by the door.',
    oru: 'There was a second. Tovi. Nine, visiting on a school rest day. No work list would have a child on it.',
    sol: 'You are comparing copies. Would you like to see what they were copied from?',
  },
  claims: [
    { id: 'claim.sealTonight', text: 'People will be sealed in tonight' },
    { id: 'claim.bulletin', text: 'The bulletin can be relied on' },
  ],
  evidence: [
    { id: 'ev.relayPost', origin: 'tam', originName: 'tam.haul on the relay',
      bearsOn: { 'claim.sealTonight': 'supports' },
      title: { mixed: 'The relay post', harmony: 'Unverified post in circulation', frequency: 'SHUT IN THE NIGHT', witnesses: 'Relay post, 02:58' },
      summary: {
        mixed: '“Door 12 closed by itself. No alarm. They are testing the seals on us.” 41 copies.',
        harmony: 'A routine closure is being discussed. See 2489-131.',
        frequency: 'SHUT IN THE NIGHT. 41 VOICES AND COUNTING.',
        witnesses: 'Posted 02:58 by tam.haul. 41 identical bodies. Author’s view at 02:40: [not recorded]',
      },
      detail: '“Door 12 closed by itself at 02:40. No alarm. They are testing the seals on us.” There are 41 copies of it. It says a door closed and that no alarm sounded. It does not say why, or how anyone would know what the closing was for.' },
    { id: 'ev.bulletin', origin: 'echo-record', originName: 'ECHO records',
      bearsOn: { 'claim.sealTonight': 'contradicts' },
      title: { mixed: 'Bulletin 2489-131', harmony: 'Verified guidance 2489-131', frequency: 'WHAT THEY WANT YOU TO BELIEVE', witnesses: '2489-131, revision 1' },
      summary: {
        mixed: '“No pressure or air alarm is active. Seals close only on alarm.”',
        harmony: 'Replaces 2489-129. The section is safe. Please keep corridors clear.',
        frequency: '“ONLY ON ALARM”, THEY SAY.',
        witnesses: '2489-131, issued 06:12, revision 1. 2489-130: [not found]',
      },
      detail: '“No pressure or air alarm is active in the Undercurrent. Door 12 passed inspection nine days ago. Seals close only on alarm. Keep corridors clear.” It speaks for now and for nine days ago. It does not mention 02:40.' },
    { id: 'ev.strip', origin: 'door-recorder', originName: 'Door recorder',
      bearsOn: { 'claim.sealTonight': 'unsettled', 'claim.bulletin': 'supports' },
      title: { mixed: 'Recorder strip', harmony: 'Instrument log', frequency: 'THE MACHINE THEY CAN’T EDIT', witnesses: 'Door recorder, two pens' },
      summary: {
        mixed: 'One shut mark near 02:40. Pressure line flat.',
        harmony: 'Section pressure remained normal throughout.',
        frequency: 'THE MACHINE THEY CAN’T EDIT: IT SHUT.',
        witnesses: 'Pen 1: one mark, 02:40 ±4 min. Pen 2: no deflection. Cause: [no channel]',
      },
      detail: 'A paper strip from the drum beside Door 12. One pen marks each time the door shuts: there is one mark, at about 02:40. The other traces air pressure: the line is flat all night. It cannot say why the door shut, it cannot tell whether an alarm sounded, and its clock drifts by a few minutes.' },
    { id: 'ev.tamAccount', origin: 'tam', originName: 'Tam, night porter',
      bearsOn: { 'claim.sealTonight': 'supports' },
      title: { mixed: 'Tam’s account' },
      summary: { mixed: 'Saw Door 12 shut. No alarm.' },
      detail: 'Tam was crossing with a load when Door 12 came down. They say there was no horn and no lamps turning. It is one person, in one place, at one moment.' },
    { id: 'ev.list', origin: 'shift-roster', originName: 'Shift roster, held by Oru',
      bearsOn: { 'claim.empty': 'contradicts' },
      title: { mixed: 'The leaked shift list' },
      summary: { mixed: 'A night roster for the Outpost. It includes “Saar, I.”' },
      detail: 'A shift roster for the Outpost, posted with no signature. It lists who was due on the night shift, and “Saar, I.” is among them. It can say who was rostered. It cannot say who was there.' },
    { id: 'ev.oruAccount', origin: 'oru', originName: 'Oru',
      bearsOn: { 'claim.empty': 'contradicts' },
      title: { mixed: 'Oru’s account' },
      summary: { mixed: 'Ilen worked nights in the Outpost.' },
      detail: 'Oru says Ilen, their partner, worked nights in the Outpost, and that they were told Ilen never did. It is one family’s account.' },
    { id: 'ev.audio', origin: 'old-recording', originName: 'Recording on the relay',
      bearsOn: { 'claim.sealTonight': 'supports' },
      title: { mixed: 'The recording' },
      summary: { mixed: '“They’re closing it, get back.”' },
      detail: 'A frightened voice, with a three-note deck chime behind it and a great deal of noise. It does not say which door, who is speaking or exactly when.' },
    { id: 'ev.slip', origin: 'station-maintenance', originName: 'Station maintenance',
      bearsOn: { 'claim.sealTonight': 'contradicts', 'claim.bulletin': 'contradicts' },
      title: { mixed: 'Maintenance slip', harmony: 'Scheduled assurance procedure', frequency: 'THEY MUTED IT', witnesses: 'Slip, printed 02:12' },
      summary: slipText,
      detail: 'A printed slip, kept under the lid of KAI’s deck: “Door 12, seal test, 02:40, alarm muted. By order of administration.” It was printed at 02:12, its signature field holds only a role, and it is a copy. It cannot say who in administration gave the order, or anything about the air now.' },
    { id: 'ev.chimeNotice', origin: 'station-notice', originName: 'Station notice',
      bearsOn: { 'claim.sealTonight': 'unsettled' }, positionOnly: true,
      title: { mixed: 'The chime notice' },
      summary: { mixed: 'Deck chimes changed to two notes ten months ago. Lower-deck speakers to follow.' },
      detail: 'A station notice, ten months old: the public deck chime now has two notes, and lower-deck speakers will be changed as parts arrive. The recording has three. It may date from before the change, or it may have been made near a speaker nobody has changed yet.' },
  ],
};
