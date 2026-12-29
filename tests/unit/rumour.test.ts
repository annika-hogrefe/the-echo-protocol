import { describe, expect, it } from 'vitest';
import { emptyRumour, intervene, leave, markDone, stageOf, toDoor, type LocationId, type Rumour } from '../../src/engine/rumour';
import { newGame, reducer } from '../../src/state/reducer';
import { loadGame, SAVE_KEY } from '../../src/state/save';

const visit = (r: Rumour, at: LocationId, help = false) =>
  leave(help ? intervene(markDone(r, at), at) : markDone(r, at), at);
const orders: LocationId[][] = [['wall', 'market', 'hideout'], ['wall', 'hideout', 'market'], ['market', 'wall', 'hideout'],
  ['market', 'hideout', 'wall'], ['hideout', 'wall', 'market'], ['hideout', 'market', 'wall']];
const all = () => orders[0].reduce((r, at) => visit(r, at), emptyRumour());

describe('the rumour', () => {
  it('runs 1, 2, 3, 4 in every order with no help', () => {
    for (const order of orders) {
      let r = emptyRumour();
      expect([stageOf(r), ...order.map((at) => stageOf(r = visit(r, at)))]).toEqual([1, 2, 3, 4]);
    }
  });
  it('gives the same end for the same interventions in any order', () => {
    for (const order of orders) {
      expect(stageOf(order.reduce((r, at) => visit(r, at, at === 'market'), emptyRumour()))).toBe(3);
      expect(stageOf(order.reduce((r, at) => visit(r, at, true), emptyRumour()))).toBe(2);
    }
  });
  it('keeps a step taken at the floor and cancels the next rise', () => {
    const first = visit(emptyRumour(), 'market', true);
    expect([stageOf(first), stageOf(visit(first, 'wall'))]).toEqual([2, 2]);
  });
  it('counts an intervention made on a revisit only on the next Leave', () => {
    const two = visit(visit(emptyRumour(), 'market'), 'wall');
    const back = intervene(two, 'market');
    expect([stageOf(back), stageOf(leave(back, 'market'))]).toEqual([3, 2]);
  });
  it('counts nothing before the main action, or twice', () => {
    expect(stageOf(leave(emptyRumour(), 'market'))).toBe(1);
    const once = visit(emptyRumour(), 'market', true);
    expect(leave(once, 'market')).toEqual(once);
    expect(intervene(once, 'market')).toEqual(once);
    expect(markDone(once, 'market')).toEqual(once);
  });
  it('does not move until Leave', () => expect(stageOf(markDone(emptyRumour(), 'market'))).toBe(1));
  it('ignores an intervention before the location is done', () =>
    expect(intervene(emptyRumour(), 'market')).toEqual(emptyRumour()));
  it('opens the door only after all three, then freezes', () => {
    expect(toDoor(visit(emptyRumour(), 'market')).atDoor).toBe(false);
    const door = toDoor(all());
    expect(door.atDoor).toBe(true);
    expect(intervene(door, 'wall')).toEqual(door);
  });
});

describe('the rumour in the game', () => {
  const inChapter2 = () => ({ ...newGame('Rin', 'auditor'), chapter: 2 as const, rumour: emptyRumour(), place: 'market', nodeId: 'x' });
  it('moves through effects and Leave, which returns to the map', () => {
    let s = reducer(inChapter2(), { type: 'choose', choiceId: 'c', next: 'x',
      effects: [{ type: 'done', location: 'market' }, { type: 'intervene', location: 'market' }] }, []);
    expect(stageOf(s.rumour!)).toBe(1);
    s = reducer(s, { type: 'leave', location: 'market' }, []);
    expect([stageOf(s.rumour!), s.place, s.nodeId]).toEqual([2, 'map', null]);
  });
  it('loads a saved rumour and rejects a broken one', () => {
    const load = (rumour: unknown) =>
      loadGame({ getItem: (k) => (k === SAVE_KEY ? JSON.stringify({ ...inChapter2(), rumour }) : null), setItem: () => {} }).status;
    expect(load(all())).toBe('ok');
    expect(load({ ...emptyRumour(), done: ['cellar'] })).toBe('corrupt');
    expect(load({ done: [] })).toBe('corrupt');
  });
});

describe('at Door 12', () => {
  it('changes nothing more', () => {
    const door = toDoor(all());
    expect(door.atDoor).toBe(true);
    for (const at of orders[0]) {
      expect(markDone(door, at)).toBe(door);
      expect(intervene(door, at)).toBe(door);
      expect(leave(door, at)).toBe(door);
    }
    const state = { ...newGame('Rin', 'auditor'), chapter: 2 as const, rumour: door, place: 'door' };
    expect(reducer(state, { type: 'leave', location: 'market' }, []).place).toBe('door');
  });
});
