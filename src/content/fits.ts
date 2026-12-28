import type { GameState } from '../state/reducer';
import type { Chapter } from './types';

/** True when everything a save refers to still exists. A content change can orphan an old save. */
export function fitsChapter(s: GameState, c: Chapter): boolean {
  const evidence = new Set(c.evidence.map((e) => e.id));
  const claims = new Set(c.claims.map((x) => x.id));
  const people = new Set(c.people.map((p) => p.id));
  const checks = new Set(Object.values(c.nodes).flatMap((n) => n.choices.filter((ch) => ch.check).map((ch) => ch.id)));
  const ratings = ['unproven', 'likely', 'established', 'open'];
  const { board, lastCheck, nodeId } = s;
  const roll = lastCheck?.result;

  return (
    (nodeId === null || Object.hasOwn(c.nodes, nodeId)) &&
    board.collected.every((id) => evidence.has(id)) &&
    Object.keys(board.examined).every((id) => evidence.has(id)) &&
    Object.entries(board.links).every(([key, relation]) => {
      const [e, claim] = key.split('|');
      return evidence.has(e) && claims.has(claim) && ['supports', 'contradicts', 'unsettled'].includes(relation);
    }) &&
    board.people.every((p) => people.has(p.personId) && evidence.has(p.evidenceId)) &&
    Object.entries(board.ratings).every(([id, r]) => claims.has(id) && ratings.includes(r?.rating)) &&
    board.errata.every((e) => claims.has(e.claimId) && evidence.has(e.promptedBy) &&
      ratings.includes(e.from) && ratings.includes(e.to)) &&
    (!lastCheck || (nodeId !== null && checks.has(lastCheck.choiceId) &&
      typeof roll?.spec.attribute === 'string' && typeof roll.spec.dc === 'number' &&
      typeof roll.total === 'number' && typeof roll.kept === 'number' && typeof roll.modifier === 'number'))
  );
}
