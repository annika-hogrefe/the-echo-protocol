import type { EvidenceFacts } from '../engine/board';
import type { Variant } from '../engine/lens';
import type { Names, Result, StatementId } from '../engine/notice';
import type { LocationId, Stage } from '../engine/rumour';
import type { Attribute, ClassId, Effect } from '../engine/types';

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
  /** Offered only to this class. */
  forClass?: ClassId;
  check?: Check;
}
export interface Node {
  id: string;
  speaker: string;
  narration: Variant<string>;
  /** Spoken aloud, so it is the same in every lens. */
  says?: string;
  /** What changes once the rumour has reached a stage. Spoken lines still never change with the lens. */
  atStage?: Partial<Record<Stage, {
    narration?: Variant<string>;
    says?: string;
    /** Said instead once something you did has changed things. */
    after?: { flag: string; says: string };
  }>>;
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
export interface Hotspot { id: string; label: string; node: string; revisit: string; place?: LocationId }
export interface FrontPage { masthead: string; headline: string; standfirst: string; has: string; omits: string }
/** Words on the Undercurrent map. */
export interface MapText {
  /** What changed: said when the rumour has risen, and when help will stop its next rise. */
  grown: string;
  held: string;
  stages: Record<Stage, { name: string; line: string; after?: { flag: string; line: string } }>;
  places: Record<LocationId, { name: string; about: string; seen: string; helped?: string; looks?: Record<Stage, string> }>;
}
/** Words at Door 12. */
export interface DoorText {
  arrive: Record<Stage, string>;
  statements: Record<Exclude<StatementId, 'insufficient'>, { text: string; from: 'rumour' | 'bulletin' }>;
  insufficient: string;
  /** What your help changed, seen at the door. */
  audio: { playing: string; pulled: string };
  stall: { saved: string; emptied: string };
  names: Record<Names, string>;
}
/** What follows the notice. */
export interface AftermathText {
  result: Record<Result, string>;
  overreach: string;
  tam: string;
  all: string;
  nothing: string;
  /** Only when Ilen's name alone was printed: Oru answers it. */
  ilen: string;
  oru: string;
  sol: string;
}
export interface Chapter {
  nodes: Record<string, Node>;
  hotspots: Hotspot[];
  account?: string;
  /** The scene a chapter starts in, when no hotspot leads to it. */
  opening?: string;
  map?: MapText;
  door?: DoorText;
  aftermath?: AftermathText;
  /** The message slips on the relay wall, and what is said when one is pinned in the wrong stack. */
  slips?: { id: string; origin: string; text: string }[];
  pinWrong?: string;
  evidence: EvidenceDef[];
  /** The claim the board opens on: this chapter's own, not one carried over. */
  openingClaim?: string;
  items: ItemDef[];
  claims: ClaimDef[];
  people: Person[];
  frontPages?: Variant<FrontPage>;
}
