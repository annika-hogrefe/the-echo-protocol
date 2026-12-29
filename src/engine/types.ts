export type Attribute = 'logic' | 'empathy' | 'signal' | 'presence' | 'resolve';
export type ClassId = 'auditor' | 'mediator' | 'splicer' | 'drifter';
export type Faction = 'harmony' | 'frequency' | 'witnesses';
export type Lens = Faction | 'mixed';

import type { LocationId } from './rumour';

/** Something a choice changes. Content describes these; the reducer applies them. */
export type Effect =
  | { type: 'trust'; faction: Faction; amount: number }
  | { type: 'reputation'; faction: Faction; amount: number }
  | { type: 'flag'; flag: string }
  | { type: 'collect'; evidenceId: string }
  | { type: 'examine'; evidenceId: string }
  | { type: 'item'; itemId: string }
  | { type: 'go'; place: string }
  | { type: 'done'; location: LocationId }
  | { type: 'intervene'; location: LocationId };
