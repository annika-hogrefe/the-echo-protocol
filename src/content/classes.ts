import type { ClassId } from '../engine/types';

export const ABOUT: Record<ClassId, { name: string; ability: string; does: string }> = {
  auditor: { name: 'Auditor', ability: 'Chain of Custody', does: 'Reveal who altered an item.' },
  mediator: { name: 'Mediator', ability: 'Common Ground', does: 'Reopen a failed conversation.' },
  splicer: { name: 'Splicer', ability: 'Strip Filter', does: 'See an item’s raw, still incomplete, data.' },
  drifter: { name: 'Drifter', ability: 'Word on the Deck', does: 'Get a second, unofficial account.' },
};
