import type { Chapter, Node } from './types';

const nodes: Node[] = [];

export const chapter2: Chapter = {
  nodes: Object.fromEntries(nodes.map((n) => [n.id, n])),
  hotspots: [],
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
