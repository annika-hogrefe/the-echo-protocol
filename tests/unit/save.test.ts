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
    const bad = ['{', 'null', '[]', JSON.stringify({ ...good, version: 4 }), JSON.stringify({ ...good, chapter: 9 }), JSON.stringify({ ...good, classId: 'bard' }),
      JSON.stringify({ ...good, board: {} }), JSON.stringify({ ...good, lastCheck: {} }),
      ...Object.keys(good).map((key) => JSON.stringify({ ...good, [key]: undefined }))];
    for (const raw of bad) expect(loadGame(memory(raw)), raw).toEqual({ status: 'corrupt' });
  });
  it('upgrades a version 1 save and keeps its roll', () => {
    const result = rollCheck({ attribute: 'signal', dc: 12, evidenceBonus: 0, advantage: false },
      { logic: 0, empathy: 0, signal: 1, presence: 0, resolve: 0 }, () => 0.4);
    const mid = reducer(newGame('Rin', 'auditor'), { type: 'resolveCheck', choiceId: 'screen.scrub', result }, []);
    const { chapter, rumour, ...rest } = mid;
    const v1 = { ...rest, version: 1, nodeId: 'screen', secondLooks: 2 };
    expect(loadGame(memory(JSON.stringify(v1))))
      .toEqual({ status: 'ok', state: { ...v1, version: 3, chapter: 1, rumour: null, slips: {}, notice: null } });
  });
  it('survives blocked or full storage', () => {
    expect(saveGame(blocked, newGame('Rin', 'auditor'))).toBe(false);
    expect(loadGame(blocked)).toEqual({ status: 'none' });
  });
});

describe('version 2 saves', () => {
  it('open as version 3 and keep their rumour', () => {
    const { slips, notice, ...rest } = newGame('Rin', 'auditor');
    const rumour = { done: ['market'], intervened: [], counted: ['market'], held: [], atDoor: false };
    const v2 = { ...rest, version: 2, chapter: 2, rumour, place: 'map' };
    expect(loadGame(memory(JSON.stringify(v2))))
      .toEqual({ status: 'ok', state: { ...v2, version: 3, slips: {}, notice: null } });
  });
  it('rejects a stack that is not one of the two', () => {
    const bad = { ...newGame('Rin', 'auditor'), slips: { 'slip.1': 'c' } };
    expect(loadGame(memory(JSON.stringify(bad))).status).toBe('corrupt');
  });
});

describe('a notice in progress', () => {
  const at = (notice: unknown) => {
    const state = { ...newGame('Rin', 'auditor'), chapter: 2, place: 'door',
      rumour: { done: [], intervened: [], counted: ['wall', 'market', 'hideout'], held: [], atDoor: true }, notice };
    return loadGame({ getItem: () => JSON.stringify(state), setItem: () => {} }).status;
  };
  const draft = { source: 'ev.strip', headings: { closed: 'confirmed' }, pins: { closed: ['ev.strip'] }, posted: ['insufficient'], names: 'ilen', look: null, result: null };
  it('is kept', () => {
    expect(at(draft)).toBe('ok');
    expect(at({ ...draft, look: { evidenceId: 'ev.bulletin', lens: 'harmony' }, result: 'quiet' })).toBe('ok');
  });
  it('is called corrupt when its shape is wrong', () => {
    for (const bad of [{ ...draft, posted: 'closed' }, { ...draft, names: 'some' }, { ...draft, headings: { closed: 'true' } }, { ...draft, result: 'riot' }]) {
      expect(at(bad), JSON.stringify(bad)).toBe('corrupt');
    }
  });
});
