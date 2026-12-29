import { CLASSES } from '../engine/checks';
import { SORTED } from '../engine/notice';
import { LOCATIONS } from '../engine/rumour';
import type { GameState } from './reducer';

export const SAVE_KEY = 'echo-protocol/save';

type Store = Pick<Storage, 'getItem' | 'setItem'>;
export type LoadResult = { status: 'ok'; state: GameState } | { status: 'none' } | { status: 'corrupt' };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isFactions = (v: unknown) =>
  isObject(v) && ['harmony', 'frequency', 'witnesses'].every((f) => typeof v[f] === 'number');
const isBoard = (v: unknown) =>
  isObject(v) && Array.isArray(v.collected) && Array.isArray(v.people) && Array.isArray(v.errata) &&
  isObject(v.examined) && isObject(v.links) && isObject(v.ratings) && typeof v.seq === 'number';
const isPlaces = (v: unknown) => Array.isArray(v) && v.every((x) => (LOCATIONS as readonly unknown[]).includes(x));
const isRumour = (v: unknown) =>
  isObject(v) && isPlaces(v.done) && isPlaces(v.intervened) && isPlaces(v.counted) && isPlaces(v.held) &&
  typeof v.atDoor === 'boolean';
const isSlips = (v: unknown) => isObject(v) && Object.values(v).every((x) => x === 'a' || x === 'b');
const isOneOf = (v: unknown, list: readonly string[]) => typeof v === 'string' && list.includes(v);
const isStrings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isStatements = (v: unknown) => Array.isArray(v) && v.every((x) => isOneOf(x, [...SORTED, 'insufficient']));
const isNotice = (v: unknown) =>
  v === null || (isObject(v) && (v.source === null || typeof v.source === 'string') &&
    isObject(v.headings) && Object.values(v.headings).every((x) => isOneOf(x, ['confirmed', 'contradicted', 'assumed', 'unknown'])) &&
    isObject(v.pins) && Object.values(v.pins).every(isStrings) && isStatements(v.posted) &&
    isOneOf(v.names, ['none', 'ilen', 'all']) &&
    (v.look === null || (isObject(v.look) && typeof v.look.evidenceId === 'string' && isOneOf(v.look.lens, ['harmony', 'frequency', 'witnesses', 'mixed']))) &&
    (v.result === null || isOneOf(v.result, ['quiet', 'shut', 'rush'])));
const isLastCheck = (v: unknown) =>
  v === null || (isObject(v) && typeof v.choiceId === 'string' && typeof v.rerolled === 'boolean' &&
    isObject(v.result) && isObject(v.result.spec) && Array.isArray(v.result.dice));

function isGameState(v: unknown): v is GameState {
  return isObject(v) && v.version === 3 && isSlips(v.slips) && isNotice(v.notice) &&
    ((v.chapter === 1 && v.rumour === null) || (v.chapter === 2 && isRumour(v.rumour))) &&
    typeof v.name === 'string' &&
    typeof v.classId === 'string' && Object.hasOwn(CLASSES, v.classId) &&
    (v.nodeId === null || typeof v.nodeId === 'string') &&
    typeof v.place === 'string' &&
    isObject(v.flags) && isObject(v.usedChoices) &&
    isFactions(v.trust) && isFactions(v.reputation) &&
    typeof v.secondLooks === 'number' &&
    Array.isArray(v.inventory) &&
    isBoard(v.board) &&
    isLastCheck(v.lastCheck) &&
    (v.steady === null || typeof v.steady === 'boolean');
}

/** Version 1 saves are Chapter 1 saves. Version 2 saves had no slips or notice yet. */
function upgrade(v: unknown) {
  const two = isObject(v) && v.version === 1 ? { ...v, version: 2, chapter: 1, rumour: null } : v;
  return isObject(two) && two.version === 2 ? { ...two, version: 3, slips: {}, notice: null } : two;
}

export function loadGame(storage: Store): LoadResult {
  let raw: string | null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return { status: 'none' };
  }
  if (raw === null) return { status: 'none' };
  try {
    const state: unknown = upgrade(JSON.parse(raw));
    return isGameState(state) ? { status: 'ok', state } : { status: 'corrupt' };
  } catch {
    return { status: 'corrupt' };
  }
}

/** False when the browser will not store it, so the game can say so. */
export function saveGame(storage: Store, state: GameState): boolean {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
