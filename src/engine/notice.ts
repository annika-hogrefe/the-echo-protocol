/** The notice at Door 12: what a posted statement can rest on, and how the deck takes it. */
import type { EvidenceFacts } from './board';
import type { Stage } from './rumour';
import type { Lens } from './types';

export const SORTED = ['closed', 'noAlarm', 'tonight', 'onUs', 'noFault', 'onlyAlarm'] as const;
/** `insufficient` says the evidence does not show enough. It is never sorted or pinned. */
export type StatementId = (typeof SORTED)[number] | 'insufficient';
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

export interface Draft {
  source: string | null;
  headings: Partial<Record<StatementId, Heading>>;
  pins: Partial<Record<StatementId, string[]>>;
  posted: StatementId[];
  names: Names;
  /** The one look through another view, once taken. */
  look: { evidenceId: string; lens: Lens } | null;
}
export type NoticeState = Draft & { result: Result | null };

const MAX_POSTED = 3;
/** Always to hand, whatever third source you choose. */
export const GIVEN = ['ev.relayPost', 'ev.bulletin'];

export const emptyDraft = (): Draft => ({ source: null, headings: {}, pins: {}, posted: [], names: 'none', look: null });

export function chooseSource(d: Draft, id: string): Draft {
  const pins = Object.fromEntries(Object.entries(d.pins).map(([s, ids]) => [s, ids.filter((p) => p === id || GIVEN.includes(p))]));
  return { ...d, source: id, pins };
}

export function sort(d: Draft, s: StatementId, h: Heading): Draft {
  return s === 'insufficient' ? d : { ...d, headings: { ...d.headings, [s]: h } };
}

export function togglePin(d: Draft, s: StatementId, evidenceId: string): Draft {
  if (s === 'insufficient') return d;
  const now = d.pins[s] ?? [];
  const next = now.includes(evidenceId) ? now.filter((p) => p !== evidenceId) : [...now, evidenceId];
  return { ...d, pins: { ...d.pins, [s]: next } };
}

export function togglePost(d: Draft, s: StatementId): Draft {
  if (d.posted.includes(s)) return { ...d, posted: d.posted.filter((p) => p !== s) };
  return d.posted.length < MAX_POSTED ? { ...d, posted: [...d.posted, s] } : d;
}

export function ready(d: Draft): boolean {
  return SORTED.every((s) => {
    const h = d.headings[s];
    return h !== undefined && (h === 'assumed' || h === 'unknown' || (d.pins[s]?.length ?? 0) > 0);
  });
}

export function postsOf(d: Draft): Post[] {
  return d.posted.map((s) => ({ statement: s, heading: d.headings[s] ?? 'unknown', pins: d.pins[s] ?? [] }));
}

export const canPost = (d: Draft) => ready(d) && d.posted.length > 0;

export function originsPinned(pins: string[], facts: EvidenceFacts[]): number {
  return new Set(facts.filter((f) => pins.includes(f.id)).map((f) => f.origin)).size;
}

export const overreached = (posts: Post[]): StatementId[] => posts.filter((p) => !stands(p)).map((p) => p.statement);
