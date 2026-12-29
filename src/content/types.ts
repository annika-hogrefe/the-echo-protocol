import type { EvidenceFacts } from '../engine/board';
import type { Variant } from '../engine/lens';
import type { Attribute, Effect } from '../engine/types';

export interface Outcome { next: string | null; effects: Effect[] }
export interface Check {
  attribute: Attribute;
  dc: 8 | 12 | 15 | 18;
  claimId?: string;
  onSuccess: Outcome;
  onFailure: Outcome;
  /** Flavour added on a natural 20 or 1. */
  twenty: string;
  one: string;
}
export interface Choice {
  id: string;
  label: Variant<string>;
  next: string | null;
  effects?: Effect[];
  requires?: string[];
  unless?: string;
  check?: Check;
}
export interface Node {
  id: string;
  speaker: string;
  narration: Variant<string>;
  /** Spoken aloud, so it is the same in every lens. */
  says?: string;
  still?: boolean;
  choices: Choice[];
}
export interface EvidenceDef extends EvidenceFacts {
  title: Variant<string>;
  summary: Variant<string>;
  detail: string;
  originName: string;
}
export interface ItemDef { id: string; name: string; from: string }
export interface ClaimDef { id: string; text: string }
export interface Person { id: string; name: string; knownWith?: string; description: Variant<string> }
export interface Hotspot { id: string; label: string; node: string; revisit: string }
export interface FrontPage { masthead: string; headline: string; standfirst: string; has: string; omits: string }
export interface Chapter {
  nodes: Record<string, Node>;
  hotspots: Hotspot[];
  account?: string;
  evidence: EvidenceDef[];
  items: ItemDef[];
  claims: ClaimDef[];
  people: Person[];
  frontPages?: Variant<FrontPage>;
}
