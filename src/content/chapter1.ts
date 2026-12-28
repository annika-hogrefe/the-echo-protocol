import type { Chapter, Node } from './types';

const nodes: Node[] = [
  // ------------------------------------------------------------- the viewscreen
  {
    id: 'screen', speaker: 'narrator', still: true,
    narration: {
      mixed: 'The Atrium viewscreen is meant to show arrivals. Instead it plays the same silent footage, over and over. A heavy door, marked 7, begins to close. On the far side, two figures. One of them raises a hand. The picture ends before the door does. Around you, people have stopped walking. Nobody seems to be looking at quite the same thing.',
    },
    choices: [
      { id: 'screen.keep', label: { mixed: 'Keep a copy of the transmission' }, next: 'screen.kept', unless: 'has-clip',
        effects: [{ type: 'collect', evidenceId: 'ev.transmission' }, { type: 'flag', flag: 'has-clip' }] },
      { id: 'screen.scrub', label: { mixed: 'Go through it frame by frame' }, next: null, requires: ['has-clip'],
        check: {
          attribute: 'signal', dc: 12,
          onSuccess: { next: 'screen.jump', effects: [{ type: 'examine', evidenceId: 'ev.transmission' }, { type: 'flag', flag: 'found-jump' }] },
          onFailure: { next: 'screen.nojump', effects: [] },
          twenty: 'You see exactly where the leap falls: between the raised hand and the door meeting the floor.',
          one: 'You jog the controls too hard. Your query is logged against your name.',
        } },
      { id: 'screen.repost', label: { mixed: 'Save the copy a resident is passing around' }, next: 'screen.reposted', requires: ['has-clip'], unless: 'has-repost',
        effects: [{ type: 'collect', evidenceId: 'ev.repost' }, { type: 'flag', flag: 'has-repost' }, { type: 'trust', faction: 'frequency', amount: 1 }] },
      { id: 'screen.leave', label: { mixed: 'Step away from the screen' }, next: null },
    ],
  },
  {
    id: 'screen.kept', speaker: 'narrator', still: true,
    narration: { mixed: 'You pull a copy to your handheld. It arrives with no sender, no date and no sound. It is now the first thing you own on this station, and you do not yet know what it is.' },
    choices: [{ id: 'screen.kept.back', label: { mixed: 'Look again' }, next: 'screen' }],
  },
  {
    id: 'screen.jump', speaker: 'narrator', still: true,
    narration: { mixed: 'Frame by frame, the timecode runs cleanly, then leaps. Something is not where it should be. A gap does not tell you what was in it, or who took it out, or why. It tells you this copy is not the whole of what a camera saw.' },
    choices: [{ id: 'screen.jump.back', label: { mixed: 'Step back' }, next: 'screen' }],
  },
  {
    id: 'screen.nojump', speaker: 'narrator', still: true,
    narration: { mixed: 'The frames blur into each other. Something in the middle feels abrupt, the way a sentence does with a word missing, but you cannot put your finger on it. The footage keeps its secrets for now.' },
    choices: [{ id: 'screen.nojump.back', label: { mixed: 'Step back' }, next: 'screen' }],
  },
  {
    id: 'screen.reposted', speaker: 'narrator', still: true,
    narration: { mixed: 'A resident flicks it across to you. It is the same pictures with a caption on top: THEY KNEW. It has been shared four thousand times since breakfast. Four thousand people have seen it. That is not four thousand people who were there.' },
    choices: [{ id: 'screen.reposted.back', label: { mixed: 'Back to the screen' }, next: 'screen' }],
  },

  // ------------------------------------------------------------- the terminal
  {
    id: 'terminal', speaker: 'echo',
    narration: { mixed: 'A public ECHO terminal stands between two benches. Its light brightens as you approach, the way a good host looks up.' },
    says: 'Welcome to NOVA-9. You have arrived during an unusual morning. I can help you keep it in proportion.',
    choices: [
      { id: 'terminal.notice', label: { mixed: 'Ask what happened in the Outpost' }, next: 'terminal.noticed', unless: 'has-notice',
        effects: [{ type: 'collect', evidenceId: 'ev.notice' }, { type: 'examine', evidenceId: 'ev.notice' }, { type: 'flag', flag: 'has-notice' }, { type: 'trust', faction: 'harmony', amount: 1 }] },
      { id: 'terminal.log', label: { mixed: 'Request the maintenance record for Door 7' }, next: 'terminal.logged', requires: ['first-pass'], unless: 'got-log',
        effects: [{ type: 'collect', evidenceId: 'ev.doorLog' }, { type: 'examine', evidenceId: 'ev.doorLog' }, { type: 'flag', flag: 'got-log' }] },
      { id: 'terminal.leave', label: { mixed: 'Leave the terminal' }, next: null },
    ],
  },
  {
    id: 'terminal.noticed', speaker: 'echo',
    narration: { mixed: 'A short notice appears, dated eleven months ago and laid out with great care.' },
    says: 'The Outpost was closed for refit and held no occupants. I understand why the pictures are upsetting. Pictures often arrive without the things that would explain them.',
    choices: [{ id: 'terminal.noticed.back', label: { mixed: 'Ask something else' }, next: 'terminal' }],
  },
  {
    id: 'terminal.logged', speaker: 'echo',
    narration: { mixed: 'There is a pause, long enough to notice, before the record is released. It is mostly numbers. One line says that Door 7 cycled to closed at 03:12. The line beneath it, where the number of people nearby should be, says only: unavailable.' },
    says: 'Maintenance records are public. I would not want you to think otherwise. I would ask you not to read a missing number as a number.',
    choices: [{ id: 'terminal.logged.back', label: { mixed: 'Ask something else' }, next: 'terminal' }],
  },

  // ------------------------------------------------------------- Juno
  {
    id: 'juno', speaker: 'juno',
    narration: { mixed: 'Someone in a mended work coat is watering a long planter beneath the viewscreen. They have their back to the footage, and take care to keep it there.' },
    says: 'If you are here about the screen, I have nothing clever to say about it. These need water either way.',
    choices: [
      { id: 'juno.saw', label: { mixed: 'Ask whether they have watched it' }, next: 'juno.watched', unless: 'first-pass' },
      { id: 'juno.tag', label: { mixed: 'Ask who the plants belong to' }, next: 'juno.tagged', requires: ['first-pass'], unless: 'got-tag',
        effects: [{ type: 'collect', evidenceId: 'ev.planterTag' }, { type: 'examine', evidenceId: 'ev.planterTag' }, { type: 'flag', flag: 'got-tag' }, { type: 'item', itemId: 'planter-tag' }, { type: 'trust', faction: 'witnesses', amount: 1 }] },
      { id: 'juno.ilen', label: { mixed: 'Ask them to tell you about Ilen' }, next: null, requires: ['got-tag'],
        check: {
          attribute: 'empathy', dc: 12, claimId: 'claim.shutIn',
          onSuccess: { next: 'juno.opens', effects: [{ type: 'flag', flag: 'asked-ilen' }, { type: 'reputation', faction: 'witnesses', amount: 1 }] },
          onFailure: { next: 'juno.closes', effects: [{ type: 'flag', flag: 'asked-ilen' }, { type: 'reputation', faction: 'witnesses', amount: -1 }] },
          twenty: 'Juno goes on longer than they meant to, and seems glad of it.',
          one: 'You say “was” where Juno says “is”. They notice.',
        } },
      { id: 'juno.leave', label: { mixed: 'Leave them to it' }, next: null },
    ],
  },
  {
    id: 'juno.watched', speaker: 'juno',
    narration: { mixed: 'The watering can does not stop.' },
    says: 'Once. Once was what it needed. My feed had it with a safety notice over the top. My neighbour’s had it with a list of people to blame. We stopped talking about it before we started arguing.',
    choices: [{ id: 'juno.watched.back', label: { mixed: 'Say something else' }, next: 'juno' }],
  },
  {
    id: 'juno.tagged', speaker: 'juno',
    narration: { mixed: 'Juno turns over a small plastic tag pushed into the soil. In neat marker: I. Saar, Outpost bay, feed Tuesdays. They hold it out for you to copy, and do not let go of it.' },
    says: 'Ilen’s. Ilen traded me seedlings for gossip. Worked out in the Outpost, mostly nights. I’ve been told there was nobody working out there. So I don’t know whose plants these are, do I?',
    choices: [{ id: 'juno.tagged.back', label: { mixed: 'Stay a moment' }, next: 'juno' }],
  },
  {
    id: 'juno.opens', speaker: 'juno',
    narration: { mixed: 'Juno sets the can down for the first time. They sit on the edge of the planter and talk for a long while, mostly about small things.' },
    says: 'Ilen sang badly on purpose so the kid would correct them. Kept basil for people who couldn’t pay. Was Vesh, and tired of being asked what the Vesh think. I’d like one person to write down that Ilen was funny.',
    choices: [{ id: 'juno.opens.back', label: { mixed: 'Write it down' }, next: null }],
  },
  {
    id: 'juno.closes', speaker: 'juno',
    narration: { mixed: 'You ask too directly, or too early. Juno picks the can back up, and whatever was about to be said goes back where it came from.' },
    says: 'You want it for your report. I see that. Come back when you want it for something else.',
    choices: [{ id: 'juno.closes.back', label: { mixed: 'Leave them be' }, next: null }],
  },

  // ------------------------------------------------------------- whose account
  {
    id: 'account', speaker: 'narrator',
    narration: { mixed: 'Three messages are waiting on your handheld. Each offers to tell you what you have just seen. You can read them all eventually. Only one gets to be first, and whatever comes first has a way of becoming the thing the others are measured against.' },
    choices: [
      { id: 'account.harmony', label: { mixed: 'ECHO’s public bulletin' }, next: 'account.opened',
        effects: [{ type: 'trust', faction: 'harmony', amount: 3 }, { type: 'flag', flag: 'account' }, { type: 'flag', flag: 'account-harmony' }] },
      { id: 'account.frequency', label: { mixed: 'The unsigned relay message' }, next: 'account.opened',
        effects: [{ type: 'trust', faction: 'frequency', amount: 3 }, { type: 'flag', flag: 'account' }, { type: 'flag', flag: 'account-frequency' }] },
      { id: 'account.witnesses', label: { mixed: 'A request to the Witness archive' }, next: 'account.opened',
        effects: [{ type: 'trust', faction: 'witnesses', amount: 3 }, { type: 'flag', flag: 'account' }, { type: 'flag', flag: 'account-witnesses' }] },
      { id: 'account.wait', label: { mixed: 'Not yet' }, next: null },
    ],
  },
  {
    id: 'account.opened', speaker: 'narrator',
    narration: {
      mixed: 'You open it.',
      harmony: 'The bulletin opens. It is calm, well ordered and easy to read. The room seems a little quieter than before.',
      frequency: 'The relay opens in pieces, faster than you can finish any of them. The room seems a good deal louder than before.',
      witnesses: 'The archive sends a finding aid: references, times, lengths. The room seems flatter and very exact.',
    },
    choices: [{ id: 'account.opened.back', label: { mixed: 'Look up at the Atrium' }, next: null }],
  },

  // ------------------------------------------------------------- the revisit
  {
    id: 'revisit.screen', speaker: 'narrator', still: true,
    narration: {
      mixed: 'The footage plays again.',
      harmony: 'Door 7 performs its seal as designed. Station records show a suppression alarm, F-7, raised in the Outpost at 03:09, three minutes before closure. The section is listed as unoccupied. The figures in frame are not discussed. Residents are advised that alarms exist so that doors can act quickly.',
      frequency: 'THE HAND. Look at the hand. The relay has a name for you: Ilen Saar was in there, grew food for half this deck, and was shut in like stock. Ask the neighbour. No one says who wrote the post, when they learned it, or what was happening behind the camera.',
      witnesses: 'Item 7.1. Door begins to close, 03:12:04. Two figures. Audio [inaudible]. The file header records a duration 40 seconds longer than the file supplied. The missing interval is noted, not reconstructed. Left of frame: not recorded. Intent: outside the scope of this record.',
    },
    choices: [
      { id: 'revisit.screen.done', next: null, effects: [{ type: 'flag', flag: 'revisited' }],
        label: {
          mixed: 'Step back',
          harmony: 'Accept that the door did its job',
          frequency: 'Remember the name',
          witnesses: 'Note the missing 40 seconds',
        } },
    ],
  },
  {
    id: 'revisit.juno', speaker: 'juno',
    narration: {
      mixed: 'Juno is still watering.',
      harmony: 'A resident, visibly unsettled by unverified material, continues routine maintenance of a planter. Such reactions are normal and usually pass.',
      frequency: 'JUNO MARR: the neighbour. Kept Ilen’s plants alive while the station pretended Ilen never existed. Why has nobody asked them on air?',
      witnesses: 'Marr, J. Holder of one planter tag, undated. Recollections not yet recorded. Reliability of memory after eleven months: not assessed.',
    },
    says: 'You’re looking at me differently. That’s all right. Everyone has been, since this morning. Water’s still water.',
    choices: [{ id: 'revisit.juno.back', next: null,
      label: { mixed: 'Say goodbye', harmony: 'Reassure them', frequency: 'Ask them to go public', witnesses: 'Ask them to make a statement' } }],
  },
];

export const chapter1: Chapter = {
  nodes: Object.fromEntries(nodes.map((n) => [n.id, n])),
  account: 'account',
  hotspots: [
    { id: 'screen', label: 'The viewscreen', node: 'screen', revisit: 'revisit.screen' },
    { id: 'terminal', label: 'The ECHO terminal', node: 'terminal', revisit: 'terminal' },
    { id: 'juno', label: 'The planter', node: 'juno', revisit: 'revisit.juno' },
  ],
  claims: [
    { id: 'claim.shutIn', text: 'People were shut behind that door' },
    { id: 'claim.empty', text: 'The Outpost was empty' },
    { id: 'claim.fabricated', text: 'The footage is fabricated' },
  ],
  people: [
    { id: 'juno', name: 'Juno Marr', knownWith: 'got-tag', description: {
      mixed: 'A neighbour who waters a planter beneath the viewscreen.',
      harmony: 'A resident affected by unverified material.',
      frequency: 'The neighbour who would not forget.',
      witnesses: 'Marr, J. Holder of one tag.' } },
    { id: 'ilen', name: 'Ilen Saar', knownWith: 'got-tag', description: {
      mixed: 'The name on a planter tag.',
      harmony: 'No current record of employment in the Outpost.',
      frequency: 'Grew food for half the deck. Where is Ilen?',
      witnesses: 'Saar, I. Named on one undated object.' } },
    { id: 'echo', name: 'ECHO', description: {
      mixed: 'The intelligence that keeps the station’s news and records.',
      harmony: 'Your guide to verified information.',
      frequency: 'The thing that decides what you see.',
      witnesses: 'Custodian of record. Edit history: not public.' } },
  ],
  evidence: [
    { id: 'ev.transmission', origin: 'cut-clip', originName: 'The clip',
      bearsOn: { 'claim.shutIn': 'supports', 'claim.fabricated': 'unsettled' },
      title: { mixed: 'The transmission', harmony: 'Unverified clip', frequency: 'THE FOOTAGE', witnesses: 'Item 7.1, recording' },
      summary: { mixed: 'Door 7 closes. No sound.', harmony: 'Footage of a routine seal, source unknown.', frequency: 'A door shuts on two people.', witnesses: 'Silent recording. Door 7. Two figures.' },
      detail: 'A silent recording with no sender and no date. A door marked 7 begins to close. Two figures stand beyond it; one raises a hand. The picture stops before the door is shut. It shows that a camera saw something like this. It does not show what came before, what came after, or anything outside the frame.' },
    { id: 'ev.repost', origin: 'cut-clip', originName: 'The clip',
      bearsOn: { 'claim.shutIn': 'supports' },
      title: { mixed: 'A resident’s copy', harmony: 'Unofficial reshare', frequency: '4,000 shares', witnesses: 'Item 7.2, derivative copy' },
      summary: { mixed: 'The same pictures, with a caption.', harmony: 'A duplicate carrying speculation.', frequency: 'THEY KNEW. Everyone is seeing it.', witnesses: 'Copy of 7.1 with added text.' },
      detail: 'The same pictures as the transmission with the words THEY KNEW laid over them. The caption is new. Nothing underneath it is. However often it is passed on, it remains one recording.' },
    { id: 'ev.notice', origin: 'echo-record', originName: 'ECHO records',
      bearsOn: { 'claim.empty': 'supports', 'claim.shutIn': 'contradicts' },
      title: { mixed: 'ECHO’s notice', harmony: 'Verified notice', frequency: 'THE OFFICIAL LINE', witnesses: 'Item 3.4, public notice' },
      summary: { mixed: 'Says the Outpost was empty.', harmony: 'The section held no occupants.', frequency: 'Nobody there, they say.', witnesses: 'Statement of non-occupancy.' },
      detail: 'A public notice dated eleven months ago: the Outpost was closed for refit and held no occupants. It names no author. The page has been revised twice since it was first posted, and the earlier versions are not offered.' },
    { id: 'ev.planterTag', origin: 'hydroponics', originName: 'Atrium hydroponics',
      bearsOn: { 'claim.shutIn': 'supports', 'claim.empty': 'contradicts' },
      title: { mixed: 'Planter tag', harmony: 'Personal gardening label', frequency: 'ILEN’S TAG', witnesses: 'Item 9.1, plastic label' },
      summary: { mixed: 'I. Saar, Outpost bay, feed Tuesdays.', harmony: 'An old label of uncertain date.', frequency: 'Proof Ilen worked out there.', witnesses: 'Handwritten. Undated.' },
      detail: 'A plastic tag from the planter, written in marker: I. Saar, Outpost bay, feed Tuesdays. Someone called I. Saar had reason to write that they would be found in the Outpost. The tag does not say when, and it does not say where they were on any particular night.' },
    { id: 'ev.doorLog', origin: 'maintenance', originName: 'Station maintenance',
      bearsOn: { 'claim.fabricated': 'contradicts', 'claim.shutIn': 'unsettled' },
      title: { mixed: 'Door 7 cycle record', harmony: 'Maintenance entry', frequency: 'THE DOOR LOG', witnesses: 'Item 5.2, cycle record' },
      summary: { mixed: 'Closed 03:12. Occupancy unavailable.', harmony: 'Door operated correctly at 03:12.', frequency: 'It shut. 03:12. They logged it.', witnesses: 'Closure 03:12. One field empty.' },
      detail: 'An automatic record. Door 7 cycled to closed at 03:12, eleven months ago. The field for the number of people nearby reads unavailable. A door did close. The record cannot say whether anyone was behind it.' },
  ],
  frontPages: {
    mixed: { masthead: 'Unsorted draft', headline: 'A door closes. You can’t yet say why.',
      standfirst: 'Silent footage appears across NOVA-9. Nobody can say who sent it.',
      has: 'The pictures, and your own uncertainty.', omits: 'Any account of what came before the door moved.' },
    harmony: { masthead: 'ECHO Public Bulletin 2489-117', headline: 'Safety protocol secured an unoccupied section',
      standfirst: 'An alarm was raised at 03:09. Door 7 sealed as designed. Residents may continue their day.',
      has: 'An alarm at 03:09, three minutes before the door closed.', omits: 'Who was there, and anyone who disagrees.' },
    frequency: { masthead: 'RELAY // unsigned', headline: 'THEY SHUT THE DOOR ON THEM',
      standfirst: 'Ilen Saar was in there. Ask the neighbour. You already know who benefits.',
      has: 'A claim that Ilen Saar was behind the door.', omits: 'Who is saying this, how they know, and when.' },
    witnesses: { masthead: 'Witness Archive, box NV-9', headline: 'Item 7.1: recording, Door 7',
      standfirst: 'Supplied file is 40 seconds shorter than its own header states.',
      has: 'A gap of 40 seconds in the recording.', omits: 'Motive, memory and anything outside the frame.' },
  },
};
