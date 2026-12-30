import type { ChapterNo } from '../content/chapters';
import * as boardRules from '../engine/board';
import type { Board, EvidenceFacts, PersonRole, Rating, Relation } from '../engine/board';
import { better, type CheckResult } from '../engine/checks';
import { clampReputation } from '../engine/lens';
import * as noticeRules from '../engine/notice';
import type { Draft, Heading, Names, NoticeState, StatementId } from '../engine/notice';
import { emptyRumour, intervene, leave, markDone, stageOf, toDoor, type LocationId, type Rumour } from '../engine/rumour';
import type { Stack } from '../engine/slips';
import type { ClassId, Effect, Faction, Lens } from '../engine/types';

export interface GameState {
  version: 3;
  chapter: ChapterNo;
  /** Null until the Undercurrent. */
  rumour: Rumour | null;
  /** Which stack each message slip is in. */
  slips: Record<string, Stack>;
  /** Null until you reach Door 12. */
  notice: NoticeState | null;
  name: string;
  classId: ClassId;
  nodeId: string | null;
  place: string;
  flags: Record<string, true>;
  trust: Record<Faction, number>;
  reputation: Record<Faction, number>;
  secondLooks: number;
  inventory: string[];
  board: Board;
  /** The roll the player is still looking at. Cleared once they move on. */
  lastCheck: {
    choiceId: string;
    result: CheckResult;
    rerolled: boolean;
    /** After a Second Look: the new roll, shown even when it is not the one kept. */
    again?: CheckResult;
    first?: CheckResult;
  } | null;
  usedChoices: Record<string, true>;
  /** Null until the player chooses: the device's reduced-motion setting decides. */
  steady: boolean | null;
}

export type Action =
  | { type: 'choose'; choiceId: string; effects: Effect[]; next: string | null }
  | { type: 'resolveCheck'; choiceId: string; result: CheckResult }
  | { type: 'secondLook'; result: CheckResult }
  | { type: 'open'; nodeId: string | null }
  | { type: 'travel'; place: string }
  | { type: 'leave'; location: LocationId }
  | { type: 'slip'; id: string; stack: Stack | null; total: number }
  | { type: 'nextChapter' }
  | { type: 'toDoor' }
  | { type: 'notice/source'; id: string }
  | { type: 'notice/sort'; statement: StatementId; heading: Heading }
  | { type: 'notice/pin'; statement: StatementId; evidenceId: string }
  | { type: 'notice/names'; names: Names }
  | { type: 'notice/post-toggle'; statement: StatementId }
  | { type: 'notice/look'; evidenceId: string; lens: Lens }
  | { type: 'notice/post' }
  | { type: 'board/examine'; evidenceId: string }
  | { type: 'board/link'; evidenceId: string; claimId: string; relation: Relation }
  | { type: 'board/unlink'; evidenceId: string; claimId: string }
  | { type: 'board/connect'; personId: string; evidenceId: string; role: PersonRole }
  | { type: 'board/rate'; claimId: string; rating: Rating }
  | { type: 'setSteady'; steady: boolean };

const MAX_SECOND_LOOKS = 3;
const noFactions = () => ({ harmony: 0, frequency: 0, witnesses: 0 });

export function newGame(name: string, classId: ClassId): GameState {
  return {
    version: 3, chapter: 1, rumour: null, slips: {}, notice: null, name, classId, nodeId: null, place: 'atrium', flags: {},
    trust: noFactions(), reputation: noFactions(), secondLooks: 0, inventory: [],
    board: boardRules.emptyBoard(), lastCheck: null, usedChoices: {}, steady: null,
  };
}

function applyEffect(s: GameState, e: Effect): GameState {
  switch (e.type) {
    case 'trust':
      return { ...s, trust: { ...s.trust, [e.faction]: s.trust[e.faction] + e.amount } };
    case 'reputation':
      return { ...s, reputation: { ...s.reputation, [e.faction]: clampReputation(s.reputation[e.faction] + e.amount) } };
    case 'flag':
      return { ...s, flags: { ...s.flags, [e.flag]: true } };
    case 'collect':
      return { ...s, board: boardRules.collect(s.board, e.evidenceId) };
    case 'examine':
      return { ...s, board: boardRules.examine(s.board, e.evidenceId) };
    case 'item':
      return s.inventory.includes(e.itemId) ? s : { ...s, inventory: [...s.inventory, e.itemId] };
    case 'go':
      return { ...s, place: e.place };
    case 'done':
      return s.rumour ? { ...s, rumour: markDone(s.rumour, e.location) } : s;
    case 'intervene':
      return s.rumour ? { ...s, rumour: intervene(s.rumour, e.location) } : s;
  }
}

/** Changes the draft. Once it is posted, nothing does. */
function draft(state: GameState, change: (d: Draft) => Draft): GameState {
  if (!state.notice || state.notice.result) return state;
  const next = change(state.notice);
  return next === state.notice ? state : { ...state, notice: { ...next, result: null } };
}

function post(state: GameState): GameState {
  const { notice, rumour } = state;
  if (!notice || notice.result || !rumour || !noticeRules.canPost(notice)) return state;
  const posts = noticeRules.postsOf(notice);
  const effects: Effect[] = [];
  if (posts.some((p) => (p.statement === 'closed' || p.statement === 'noAlarm') && p.heading === 'contradicted')) {
    effects.push({ type: 'reputation', faction: 'frequency', amount: -1 });
  }
  if (notice.names !== 'none') effects.push({ type: 'trust', faction: 'frequency', amount: 1 });
  const result = noticeRules.resultOf(stageOf(rumour), posts, notice.names);
  return { ...effects.reduce(applyEffect, state), notice: { ...notice, result } };
}

export function reducer(state: GameState, action: Action, facts: EvidenceFacts[]): GameState {
  switch (action.type) {
    case 'choose': {
      // A choice pays out once; choosing it again only moves the player.
      const used = state.usedChoices[action.choiceId];
      const next = used ? state : action.effects.reduce(applyEffect, state);
      return {
        ...next, nodeId: action.next, lastCheck: null,
        usedChoices: { ...next.usedChoices, [action.choiceId]: true },
      };
    }
    case 'resolveCheck':
      if (state.usedChoices[action.choiceId]) return state;
      return {
        ...state,
        lastCheck: { choiceId: action.choiceId, result: action.result, rerolled: false },
        usedChoices: { ...state.usedChoices, [action.choiceId]: true },
      };
    case 'secondLook':
      if (!state.lastCheck || state.lastCheck.rerolled || state.secondLooks < 1) return state;
      return {
        ...state,
        secondLooks: state.secondLooks - 1,
        lastCheck: { ...state.lastCheck, result: better(state.lastCheck.result, action.result)[0], first: state.lastCheck.result, again: action.result, rerolled: true },
      };
    case 'open':
      return { ...state, nodeId: action.nodeId };
    case 'travel':
      return { ...state, place: action.place, nodeId: null };
    case 'leave':
      return state.rumour && !state.rumour.atDoor ? { ...state, rumour: leave(state.rumour, action.location), place: 'map', nodeId: null } : state;
    case 'slip': {
      const { [action.id]: _, ...rest } = state.slips;
      const slips = action.stack ? { ...rest, [action.id]: action.stack } : rest;
      // Once every slip has been in a stack, Oru can tell that you have read them.
      const flags = Object.keys(slips).length === action.total ? { ...state.flags, 'slips-placed': true as const } : state.flags;
      return { ...state, slips, flags };
    }
    case 'toDoor': {
      if (!state.rumour || state.rumour.atDoor) return state;
      const rumour = toDoor(state.rumour);
      return rumour.atDoor
        ? { ...state, rumour, place: 'door', nodeId: null, lastCheck: null, notice: { ...noticeRules.emptyDraft(), result: null } }
        : state;
    }
    case 'notice/source':
      return draft(state, (d) => noticeRules.chooseSource(d, action.id));
    case 'notice/sort':
      return draft(state, (d) => noticeRules.sort(d, action.statement, action.heading));
    case 'notice/pin':
      return draft(state, (d) => noticeRules.togglePin(d, action.statement, action.evidenceId));
    case 'notice/names':
      return draft(state, (d) => ({ ...d, names: action.names }));
    case 'notice/post-toggle':
      return draft(state, (d) => noticeRules.togglePost(d, action.statement));
    case 'notice/look':
      return draft(state, (d) => (d.look ? d : { ...d, look: { evidenceId: action.evidenceId, lens: action.lens } }));
    case 'notice/post':
      return post(state);
    case 'nextChapter':
      if (state.chapter !== 1 || !state.flags['chapter1-done']) return state;
      return { ...state, chapter: 2, rumour: emptyRumour(), place: 'arrival', nodeId: 'arrival', lastCheck: null };
    case 'board/examine':
      return { ...state, board: boardRules.examine(state.board, action.evidenceId) };
    case 'board/link':
      return { ...state, board: boardRules.link(state.board, action.evidenceId, action.claimId, action.relation) };
    case 'board/unlink':
      return { ...state, board: boardRules.unlink(state.board, action.evidenceId, action.claimId) };
    case 'board/connect':
      return { ...state, board: boardRules.connect(state.board, action.personId, action.evidenceId, action.role) };
    case 'board/rate': {
      const { board, erratum } = boardRules.rate(state.board, action.claimId, action.rating, facts);
      const secondLooks = erratum ? Math.min(MAX_SECOND_LOOKS, state.secondLooks + 1) : state.secondLooks;
      return { ...state, board, secondLooks };
    }
    case 'setSteady':
      return { ...state, steady: action.steady };
  }
}
