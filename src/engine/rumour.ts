/** The rumour's stage is worked out from what you have finished, never stored, timed or rolled. */

export const LOCATIONS = ['wall', 'market', 'hideout'] as const;
export type LocationId = (typeof LOCATIONS)[number];
export type Stage = 1 | 2 | 3 | 4;

export interface Rumour {
  /** Made: the main action is complete, or the intervention has happened. */
  done: LocationId[];
  intervened: LocationId[];
  /** Counted on Leave: only these move the stage. */
  counted: LocationId[];
  held: LocationId[];
  atDoor: boolean;
}

export const emptyRumour = (): Rumour => ({ done: [], intervened: [], counted: [], held: [], atDoor: false });

export function stageOf({ counted, held }: Rumour): Stage {
  return counted.length === 0 ? 1 : (Math.max(2, 1 + counted.length - held.length) as Stage);
}

const add = (list: LocationId[], at: LocationId) => (list.includes(at) ? list : [...list, at]);

export function markDone(r: Rumour, at: LocationId): Rumour {
  return r.atDoor || r.done.includes(at) ? r : { ...r, done: add(r.done, at) };
}

export function intervene(r: Rumour, at: LocationId): Rumour {
  if (r.atDoor || !r.done.includes(at) || r.intervened.includes(at)) return r;
  return { ...r, intervened: add(r.intervened, at) };
}

export function leave(r: Rumour, at: LocationId): Rumour {
  if (r.atDoor || !r.done.includes(at)) return r;
  const held = r.intervened.includes(at) ? add(r.held, at) : r.held;
  return { ...r, counted: add(r.counted, at), held };
}

export function toDoor(r: Rumour): Rumour {
  return r.counted.length === LOCATIONS.length ? { ...r, atDoor: true } : r;
}
