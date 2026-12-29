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
];

export const chapter2: Chapter = {
  nodes: Object.fromEntries(nodes.map((n) => [n.id, n])),
  hotspots: [],
  opening: 'arrival',
  map: {
    stages: {
      1: { name: 'Murmur', line: '“A door shut by itself.”' },
      2: { name: 'Talk', line: 'The post is going round with a recording attached.' },
      3: { name: 'Alarm', line: '“Third shift tonight, they seal us.”' },
      4: { name: 'Surge', line: '“Wedge the door.”' },
    },
    places: {
      wall: { name: 'Relay wall', about: 'A service shaft covered in lit message slips.', seen: 'You have been to the wall.' },
      market: { name: 'The market', about: 'Stalls under hanging lamps. Door 12 is at the far end.', seen: 'You have read the door recorder.' },
      hideout: { name: 'KAI’s hideout', about: 'A crawl space of salvaged screens.', seen: 'You have been to the hideout.' },
    },
  },
  items: [],
  people: [],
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
      summary: { mixed: 'Saw Door 12 shut. Heard nothing.' },
      detail: 'Tam was crossing with a load when Door 12 came down. They heard the door and nothing else. They also wrote the relay post, so this is the same witness a second time, not a second witness.' },
  ],
};
