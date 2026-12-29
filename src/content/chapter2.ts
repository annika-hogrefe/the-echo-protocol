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
      2: { says: 'It’s going round with a recording on it now. A voice, shouting. I didn’t hear any voice.' },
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

export const chapter2: Chapter = {
  slips,
  pinWrong: '“That one isn’t a copy of that,” says somebody behind you, and pulls it down.',
  nodes: Object.fromEntries([...nodes, ...wallNodes].map((n) => [n.id, n])),
  hotspots: [
    { id: 'tam', label: 'Tam', node: 'tam', revisit: 'tam', place: 'market' },
    { id: 'dessa', label: 'Dessa', node: 'dessa', revisit: 'dessa', place: 'market' },
    { id: 'recorder', label: 'The door recorder', node: 'recorder', revisit: 'recorder', place: 'market' },
    { id: 'slips', label: 'The message slips', node: 'slips', revisit: 'slips', place: 'wall' },
    { id: 'oru', label: 'Oru', node: 'oru', revisit: 'oru', place: 'wall' },
  ],
  opening: 'arrival',
  map: {
    grown: 'It has grown since you arrived.',
    held: 'The next rise will not take hold.',
    stages: {
      1: { name: 'Murmur', line: '“A door shut by itself.”' },
      2: { name: 'Talk', line: 'The post is going round with a recording attached.' },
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
      hideout: { name: 'KAI’s hideout', about: 'A crawl space of salvaged screens.', seen: 'You have been to the hideout.' },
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
  ],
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
  ],
};
