import type { Attribute, ClassId } from './types';

export type Attributes = Record<Attribute, number>;

export const CLASSES: Record<ClassId, Attributes> = {
  auditor: { logic: 3, empathy: 0, signal: 1, presence: -1, resolve: 2 },
  mediator: { logic: 0, empathy: 3, signal: -1, presence: 2, resolve: 1 },
  splicer: { logic: 2, empathy: 0, signal: 3, presence: -1, resolve: 1 },
  drifter: { logic: -1, empathy: 2, signal: 1, presence: 3, resolve: 0 },
};

export interface CheckSpec {
  attribute: Attribute;
  dc: 8 | 12 | 15 | 18;
  evidenceBonus: 0 | 1 | 2;
  advantage: boolean;
}

export interface CheckResult {
  spec: CheckSpec;
  dice: number[];
  kept: number;
  modifier: number;
  total: number;
  success: boolean;
  /** Adds a discovery or a complication; it does not decide success. */
  natural: 'twenty' | 'one' | null;
}

const d20 = (rng: () => number) => Math.floor(rng() * 20) + 1;

export function rollCheck(spec: CheckSpec, attrs: Attributes, rng: () => number): CheckResult {
  const dice = spec.advantage ? [d20(rng), d20(rng)] : [d20(rng)];
  const kept = Math.max(...dice);
  const modifier = attrs[spec.attribute] + spec.evidenceBonus;
  const total = kept + modifier;
  const natural = kept === 20 ? 'twenty' : kept === 1 ? 'one' : null;
  return { spec, dice, kept, modifier, total, success: total >= spec.dc, natural };
}

/** Reroll and keep whichever result is better. */
export function secondLook(prev: CheckResult, attrs: Attributes, rng: () => number): CheckResult {
  const next = rollCheck(prev.spec, attrs, rng);
  return next.total > prev.total ? next : prev;
}
