import type { Faction, Lens } from './types';

/** The faction leading by 2 or more, otherwise the mixed view. */
export function lensFor(trust: Record<Faction, number>): Lens {
  const [first, second] = (Object.entries(trust) as [Faction, number][]).sort((a, b) => b[1] - a[1]);
  return first[1] - second[1] >= 2 ? first[0] : 'mixed';
}

export type Variant<T> = { mixed: T } & Partial<Record<Faction, T>>;

export function view<T>(variant: Variant<T>, lens: Lens): T {
  return variant[lens] ?? variant.mixed;
}

export function clampReputation(n: number): number {
  return Math.max(-3, Math.min(3, n));
}
