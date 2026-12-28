import { describe, expect, it } from 'vitest';
import { rollCheck } from '../../src/engine/checks';
import { newGame, reducer } from '../../src/state/reducer';
import { loadGame, saveGame, SAVE_KEY } from '../../src/state/save';

const memory = (initial?: string) => {
  const data = new Map<string, string>(initial === undefined ? [] : [[SAVE_KEY, initial]]);
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};
const blocked = {
  getItem: () => { throw new Error('blocked'); },
  setItem: () => { throw new Error('full'); },
};

describe('saving', () => {
  it('reports no save', () => expect(loadGame(memory())).toEqual({ status: 'none' }));
  it('round-trips', () => {
    const store = memory();
    const state = newGame('Rin', 'drifter');
    expect(saveGame(store, state)).toBe(true);
    expect(loadGame(store)).toEqual({ status: 'ok', state });
  });
  it('keeps a roll across a reload', () => {
    const store = memory();
    const result = rollCheck({ attribute: 'signal', dc: 12, evidenceBonus: 0, advantage: false },
      { logic: 0, empathy: 0, signal: 1, presence: 0, resolve: 0 }, () => 0.4);
    const state = reducer(newGame('Rin', 'auditor'), { type: 'resolveCheck', choiceId: 'k', result }, []);
    saveGame(store, state);
    const loaded = loadGame(store);
    expect(loaded.status === 'ok' && loaded.state.lastCheck?.result).toEqual(result);
  });
  it('calls invalid JSON, a wrong version or a missing field corrupt', () => {
    const good = newGame('Rin', 'auditor');
    const bad = ['{', 'null', '[]', JSON.stringify({ ...good, version: 2 }), JSON.stringify({ ...good, classId: 'bard' }),
      JSON.stringify({ ...good, board: {} }), JSON.stringify({ ...good, lastCheck: {} }),
      ...Object.keys(good).map((key) => JSON.stringify({ ...good, [key]: undefined }))];
    for (const raw of bad) expect(loadGame(memory(raw)), raw).toEqual({ status: 'corrupt' });
  });
  it('survives blocked or full storage', () => {
    expect(saveGame(blocked, newGame('Rin', 'auditor'))).toBe(false);
    expect(loadGame(blocked)).toEqual({ status: 'none' });
  });
});
