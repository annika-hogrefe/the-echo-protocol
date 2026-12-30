export type Relation = 'supports' | 'contradicts' | 'unsettled';
export type Rating = 'unproven' | 'likely' | 'established' | 'open';
export type PersonRole = 'made' | 'altered' | 'held' | 'appears';

/** What the story knows about a piece of evidence. Never shown to the player as a verdict. */
export interface EvidenceFacts {
  id: string;
  origin: string;
  bearsOn: Record<string, Relation>;
  /** Weak context: it prompts an erratum only if you had taken a position, not from an open question. */
  positionOnly?: boolean;
}

export interface Erratum {
  claimId: string;
  from: Rating;
  to: Rating;
  promptedBy: string;
}

export interface Board {
  collected: string[];
  /** Evidence id to the moment it was first examined. */
  examined: Record<string, number>;
  /** "evidenceId|claimId" to the relation the player chose. */
  links: Record<string, Relation>;
  people: { personId: string; evidenceId: string; role: PersonRole }[];
  ratings: Record<string, { rating: Rating; at: number }>;
  errata: Erratum[];
  seq: number;
}

export const emptyBoard = (): Board => ({
  collected: [], examined: {}, links: {}, people: [], ratings: {}, errata: [], seq: 0,
});

export function collect(b: Board, id: string): Board {
  return b.collected.includes(id) ? b : { ...b, collected: [...b.collected, id] };
}

export function examine(b: Board, id: string): Board {
  if (!b.collected.includes(id) || id in b.examined) return b;
  const seq = b.seq + 1;
  return { ...b, seq, examined: { ...b.examined, [id]: seq } };
}

export function link(b: Board, evidenceId: string, claimId: string, relation: Relation): Board {
  if (!b.collected.includes(evidenceId)) return b;
  return { ...b, links: { ...b.links, [`${evidenceId}|${claimId}`]: relation } };
}

export function unlink(b: Board, evidenceId: string, claimId: string): Board {
  const key = `${evidenceId}|${claimId}`;
  if (!(key in b.links)) return b;
  const { [key]: _, ...links } = b.links;
  return { ...b, links };
}

export function connect(b: Board, personId: string, evidenceId: string, role: PersonRole): Board {
  const known = b.people.some(
    (p) => p.personId === personId && p.evidenceId === evidenceId && p.role === role);
  if (known || !b.collected.includes(evidenceId)) return b;
  return { ...b, people: [...b.people, { personId, evidenceId, role }] };
}

const DEGREE = { unproven: 0, likely: 1, established: 2 } as const;

/** True when the new rating claims less certainty than a position the player had actually taken. */
function retreats(from: Rating, to: Rating): boolean {
  if (from === 'unproven') return false;
  if (from === 'open') return to === 'unproven';
  return to === 'open' || DEGREE[to] < DEGREE[from];
}

/** Contrary or qualifying evidence first examined since the position was taken, from a new source. */
function newDoubt(b: Board, claimId: string, { rating, at: since }: { rating: Rating; at: number }, facts: EvidenceFacts[]) {
  return facts.find((f) => {
    if (f.positionOnly && rating !== 'likely' && rating !== 'established') return false;
    const relation = f.bearsOn[claimId];
    if (relation !== 'contradicts' && relation !== 'unsettled') return false;
    if ((b.examined[f.id] ?? 0) <= since) return false;
    return !facts.some(
      (old) => old.origin === f.origin && old.bearsOn[claimId] === relation && (b.examined[old.id] ?? Infinity) < since);
  });
}

export function rate(
  b: Board, claimId: string, rating: Rating, facts: EvidenceFacts[],
): { board: Board; erratum: Erratum | null } {
  const prev = b.ratings[claimId];
  if (prev?.rating === rating) return { board: b, erratum: null };

  let erratum: Erratum | null = null;
  if (prev && retreats(prev.rating, rating) && !b.errata.some((e) => e.claimId === claimId)) {
    const prompt = newDoubt(b, claimId, prev, facts);
    if (prompt) erratum = { claimId, from: prev.rating, to: rating, promptedBy: prompt.id };
  }

  const seq = b.seq + 1;
  // Moving between positions without a retreat keeps the date the position was taken.
  const held = prev && prev.rating !== 'unproven' && rating !== 'unproven' && !erratum;
  return {
    erratum,
    board: {
      ...b,
      seq,
      ratings: { ...b.ratings, [claimId]: { rating, at: held ? prev.at : seq } },
      errata: erratum ? [...b.errata, erratum] : b.errata,
    },
  };
}

/** Independent origins the player linked as support and the story agrees with. */
export function supportingOrigins(b: Board, claimId: string, facts: EvidenceFacts[]): number {
  const origins = facts
    .filter((f) => f.bearsOn[claimId] === 'supports' && b.links[`${f.id}|${claimId}`] === 'supports')
    .map((f) => f.origin);
  return new Set(origins).size;
}

export function hasAdvantage(b: Board, claimId: string, facts: EvidenceFacts[]): boolean {
  return supportingOrigins(b, claimId, facts) >= 2;
}

/** Claims held as established although examined evidence contradicts them. */
export function strainedClaims(b: Board, facts: EvidenceFacts[]): string[] {
  return Object.keys(b.ratings).filter(
    (claimId) =>
      b.ratings[claimId].rating === 'established' &&
      facts.some((f) => f.id in b.examined && f.bearsOn[claimId] === 'contradicts'));
}
