import { describe, expect, it } from 'vitest';
import { rollCheck } from '../../src/engine/checks';
import type { EvidenceFacts } from '../../src/engine/board';
import { newGame, reducer } from '../../src/state/reducer';
import type { Action, GameState } from '../../src/state/reducer';

const facts: EvidenceFacts[] = [{ id: 'tag', origin: 'hydroponics', bearsOn: { empty: 'contradicts' } }];
const run = (s: GameState, ...actions: Action[]) => actions.reduce((acc, a) => reducer(acc, a, facts), s);
const start = () => newGame('Rin', 'auditor');
const spec = { attribute: 'logic', dc: 12, evidenceBonus: 0, advantage: false } as const;
const roll = (face: number) => rollCheck(spec, { logic: 3, empathy: 0, signal: 1, presence: -1, resolve: 2 }, () => (face - 1) / 20);
const choose: Action = {
  type: 'choose', choiceId: 'c1', next: 'n2',
  effects: [{ type: 'trust', faction: 'harmony', amount: 1 }, { type: 'reputation', faction: 'witnesses', amount: 9 }],
};

describe('game state', () => {
  it('applies a choice and its effects', () => {
    const s = run(start(), choose);
    expect([s.trust.harmony, s.reputation.witnesses, s.nodeId]).toEqual([1, 3, 'n2']);
  });
  it('gives nothing for repeating a used choice, but still moves', () => {
    const s = run(start(), choose, { type: 'open', nodeId: 'n1' }, choose);
    expect([s.trust.harmony, s.nodeId]).toEqual([1, 'n2']);
  });
  it('collects, examines, sets flags and items', () => {
    const s = run(start(), { type: 'choose', choiceId: 'c2', next: null, effects: [
      { type: 'collect', evidenceId: 'tag' }, { type: 'examine', evidenceId: 'tag' },
      { type: 'flag', flag: 'met-juno' }, { type: 'item', itemId: 'chip' }, { type: 'item', itemId: 'chip' },
    ] });
    expect(s.board.collected).toEqual(['tag']);
    expect('tag' in s.board.examined).toBe(true);
    expect([s.flags['met-juno'], s.inventory]).toEqual([true, ['chip']]);
  });
  it('cannot resolve a check twice', () => {
    const s = run(start(), { type: 'resolveCheck', choiceId: 'k', result: roll(2) });
    expect(run(s, { type: 'resolveCheck', choiceId: 'k', result: roll(20) })).toBe(s);
    const later = run(s, choose);
    expect(run(later, { type: 'resolveCheck', choiceId: 'k', result: roll(20) })).toBe(later);
  });
  it('spends one token on a second look, once per check', () => {
    let s: GameState = { ...start(), secondLooks: 2 };
    s = run(s, { type: 'resolveCheck', choiceId: 'k', result: roll(2) }, { type: 'secondLook', result: roll(18) });
    expect([s.secondLooks, s.lastCheck?.result.kept, s.lastCheck?.rerolled]).toEqual([1, 18, true]);
    expect(run(s, { type: 'secondLook', result: roll(20) })).toBe(s);
  });
  it('refuses a second look with no token or after moving on', () => {
    const none = run(start(), { type: 'resolveCheck', choiceId: 'k', result: roll(2) });
    expect(run(none, { type: 'secondLook', result: roll(18) })).toBe(none);
    const moved = run({ ...none, secondLooks: 1 }, choose);
    expect(run(moved, { type: 'secondLook', result: roll(18) })).toBe(moved);
  });
  it('adds a token for an erratum, capped at 3', () => {
    const revise: Action[] = [
      { type: 'choose', choiceId: 'g', next: null, effects: [{ type: 'collect', evidenceId: 'tag' }] },
      { type: 'board/rate', claimId: 'empty', rating: 'established' },
      { type: 'board/examine', evidenceId: 'tag' },
      { type: 'board/rate', claimId: 'empty', rating: 'unproven' },
    ];
    expect(run(start(), ...revise).secondLooks).toBe(1);
    expect(run({ ...start(), secondLooks: 3 }, ...revise).secondLooks).toBe(3);
  });
});

describe('going on to Chapter 2', () => {
  const done = () => run(start(), { type: 'choose', choiceId: 'end', next: null, effects: [{ type: 'flag', flag: 'chapter1-done' }] });
  it('waits for Chapter 1 to be finished', () => expect(run(start(), { type: 'nextChapter' })).toEqual(start()));
  it('starts the arrival, carrying everything, and only once', () => {
    const before = done();
    const s = run(before, { type: 'nextChapter' });
    expect(s).toEqual({ ...before, chapter: 2, place: 'arrival', nodeId: 'arrival',
      rumour: { done: [], intervened: [], counted: [], held: [], atDoor: false } });
    const later = { ...s, place: 'map', nodeId: null };
    expect(run(later, { type: 'nextChapter' })).toEqual(later);
  });
});

describe('the notice at Door 12', () => {
  const ready3 = { done: [], intervened: [], counted: ['wall', 'market', 'hideout'] as const, held: [], atDoor: false };
  const under = (): GameState => ({ ...start(), chapter: 2, place: 'map', rumour: { ...ready3, counted: [...ready3.counted] } });
  const sorted = (['closed', 'noAlarm', 'tonight', 'onUs', 'noFault', 'onlyAlarm'] as const)
    .map((statement): Action => ({ type: 'notice/sort', statement, heading: 'unknown' }));
  const drafted = (...more: Action[]) => run(under(), { type: 'toDoor' }, ...sorted, ...more);
  const post: Action = { type: 'notice/post' };

  it('opens only once all three places are counted', () => {
    const early = { ...under(), rumour: { ...under().rumour!, counted: ['wall' as const] } };
    expect(run(early, { type: 'toDoor' })).toBe(early);
    const s = drafted();
    expect([s.place, s.rumour?.atDoor, s.notice?.result]).toEqual(['door', true, null]);
    expect(run(s, { type: 'toDoor' })).toBe(s);
  });
  it('gives one look through another view, once', () => {
    const s = drafted({ type: 'notice/look', evidenceId: 'ev.bulletin', lens: 'witnesses' });
    expect(run(s, { type: 'notice/look', evidenceId: 'ev.relayPost', lens: 'harmony' })).toBe(s);
  });
  it('refuses an empty notice', () => {
    const s = drafted();
    expect(run(s, post)).toBe(s);
  });
  it('settles the result once, and nothing changes after', () => {
    const s = drafted({ type: 'notice/post-toggle', statement: 'insufficient' }, post);
    expect(s.notice?.result).toBe('rush');
    for (const a of [post, { type: 'notice/names', names: 'all' }, { type: 'notice/post-toggle', statement: 'closed' }] as Action[]) {
      expect(run(s, a)).toBe(s);
    }
  });
  it('costs Frequency’s regard to call the post’s account contradicted', () => {
    const s = drafted({ type: 'notice/sort', statement: 'closed', heading: 'contradicted' },
      { type: 'notice/pin', statement: 'closed', evidenceId: 'ev.bulletin' },
      { type: 'notice/post-toggle', statement: 'closed' }, post);
    expect([s.reputation.frequency, s.trust.frequency]).toEqual([-1, 0]);
  });
  it('earns Frequency’s trust for printing a name', () => {
    for (const names of ['ilen', 'all'] as const) {
      const s = drafted({ type: 'notice/names', names }, { type: 'notice/post-toggle', statement: 'insufficient' }, post);
      expect(s.trust.frequency, names).toBe(1);
    }
  });
});

describe('the order of visits', () => {
  it('never changes how the notice is taken', () => {
    const places = ['wall', 'market', 'hideout'] as const;
    const orders = places.flatMap((a) => places.filter((b) => b !== a).map((b) => [a, b, places.find((x) => x !== a && x !== b)!]));
    const results = orders.map((order) => {
      let s: GameState = { ...start(), chapter: 2, rumour: { done: [...places], intervened: ['market'], counted: [], held: [], atDoor: false } };
      for (const location of order) s = run(s, { type: 'leave', location });
      s = run(s, { type: 'toDoor' });
      for (const statement of ['closed', 'noAlarm', 'tonight', 'onUs', 'noFault', 'onlyAlarm'] as const) s = run(s, { type: 'notice/sort', statement, heading: 'unknown' });
      return run(s, { type: 'notice/post-toggle', statement: 'insufficient' }, { type: 'notice/post' }).notice?.result;
    });
    expect(orders.length).toBe(6);
    expect(new Set(results)).toEqual(new Set(['shut']));
  });
});
