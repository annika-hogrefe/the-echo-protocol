/** The notice at Door 12: what a posted statement can rest on, and how the deck takes it. */
import type { Stage } from './rumour';

export type StatementId = 'closed' | 'noAlarm' | 'tonight' | 'onUs' | 'noFault' | 'onlyAlarm';
export type Heading = 'confirmed' | 'contradicted' | 'assumed' | 'unknown';
export type Names = 'none' | 'ilen' | 'all';
export type Result = 'quiet' | 'shut' | 'rush';
/** `pins` are evidence ids. */
export interface Post { statement: StatementId; heading: Heading; pins: string[] }

/** Only a source other than the statement's own appears here, so nothing can confirm itself. */
const BACKING: Partial<Record<StatementId, Partial<Record<Heading, string[]>>>> = {
  closed: { confirmed: ['ev.strip', 'ev.slip'] },
  noAlarm: { confirmed: ['ev.slip'] },
  noFault: { confirmed: ['ev.strip'] },
  onlyAlarm: { contradicted: ['ev.slip'] },
};

export function stands({ statement, heading, pins }: Post): boolean {
  if (heading === 'assumed' || heading === 'unknown') return true;
  return BACKING[statement]?.[heading]?.some((id) => pins.includes(id)) ?? false;
}

export function reaction(posts: Post[], names: Names): number {
  const says = (s: StatementId, h: Heading) => posts.some((p) => p.statement === s && p.heading === h);
  const inflames = says('closed', 'contradicted') || says('noAlarm', 'contradicted') || says('tonight', 'confirmed');
  const settles = says('closed', 'confirmed') && posts.every(stands);
  return (inflames ? 1 : settles ? -1 : 0) + (names === 'all' ? 1 : 0);
}

export function resultOf(stage: Stage, posts: Post[], names: Names): Result {
  const heat = stage + reaction(posts, names);
  return heat <= 2 ? 'quiet' : heat === 3 ? 'shut' : 'rush';
}
