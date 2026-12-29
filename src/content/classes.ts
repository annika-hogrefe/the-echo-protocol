import type { Attribute, ClassId } from '../engine/types';

/** What each attribute is for (design 8.1). */
export const ATTRIBUTES: Record<Attribute, string> = {
  logic: 'spotting contradictions',
  empathy: 'reading motives',
  signal: 'working with technology',
  presence: 'persuading people',
  resolve: 'holding out against pressure',
};

export const ABOUT: Record<ClassId, { name: string; ability: string; does: string }> = {
  auditor: { name: 'Auditor', ability: 'Chain of Custody', does: 'Reveal who altered an item.' },
  mediator: { name: 'Mediator', ability: 'Common Ground', does: 'Reopen a failed conversation.' },
  splicer: { name: 'Splicer', ability: 'Strip Filter', does: 'See an item’s raw, still incomplete, data.' },
  drifter: { name: 'Drifter', ability: 'Word on the Deck', does: 'Get a second, unofficial account.' },
};
