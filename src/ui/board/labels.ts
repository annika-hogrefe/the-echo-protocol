import type { PersonRole, Rating, Relation } from '../../engine/board';

export const RATINGS: [Rating, string][] = [['unproven', 'unproven'], ['likely', 'likely'], ['established', 'established'], ['open', 'open question']];
/** In the order the columns stand on the board. */
export const RELATIONS: [Relation, string][] = [['supports', 'Supports it'], ['unsettled', 'Doesn’t settle it'], ['contradicts', 'Contradicts it']];
export const ROLES: [PersonRole, string, string][] = [['made', 'made', 'made'], ['altered', 'altered', 'altered'], ['held', 'held', 'held'], ['appears', 'appears in', 'appears in']];
export const ratingName = (r: Rating) => RATINGS.find(([k]) => k === r)![1];
