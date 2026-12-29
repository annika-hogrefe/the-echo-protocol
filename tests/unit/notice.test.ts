import { collect, emptyBoard, examine, rate, type Rating } from '../../src/engine/board';
import { describe, expect, it } from 'vitest';
import {
  canPost, chooseSource, emptyDraft, originsPinned, overreached, postsOf, reaction, ready, resultOf, sort, stands,
  togglePin, togglePost, SORTED, type Draft, type Heading, type Post, type StatementId,
} from '../../src/engine/notice';

const p = (statement: StatementId, heading: Heading, ...pins: string[]): Post => ({ statement, heading, pins });

describe('the notice', () => {
  it('lets no source confirm itself', () => {
    expect(stands(p('closed', 'confirmed', 'ev.tamAccount', 'ev.relayPost'))).toBe(false);
    expect(stands(p('noFault', 'confirmed', 'ev.bulletin'))).toBe(false);
    expect(stands(p('closed', 'confirmed', 'ev.strip'))).toBe(true);
  });
  it('matches every statement to the sources that can show it', () => {
    const shown: [StatementId, Heading, string][] = [['closed', 'confirmed', 'ev.slip'], ['noAlarm', 'confirmed', 'ev.slip'],
      ['noFault', 'confirmed', 'ev.strip'], ['onlyAlarm', 'contradicted', 'ev.slip']];
    for (const [s, h, pin] of shown) expect(stands(p(s, h, pin)), s).toBe(true);
    expect(stands(p('noAlarm', 'confirmed', 'ev.strip'))).toBe(false);
    expect(stands(p('onlyAlarm', 'contradicted', 'ev.strip'))).toBe(false);
    expect(stands(p('onlyAlarm', 'confirmed', 'ev.slip'))).toBe(false);
    expect(stands(p('closed', 'contradicted', 'ev.strip'))).toBe(false);
  });
  it('never counts Assumed or Unknown against you', () => {
    expect(stands(p('tonight', 'unknown'))).toBe(true);
    expect(stands(p('closed', 'assumed'))).toBe(true);
  });
  it('reaches every result', () => {
    const truth = [p('closed', 'confirmed', 'ev.strip')];
    expect(resultOf(2, truth, 'none')).toBe('quiet');
    expect(resultOf(4, truth, 'none')).toBe('shut');
    expect(resultOf(4, [], 'none')).toBe('rush');
    expect(resultOf(3, [p('closed', 'contradicted', 'ev.bulletin')], 'none')).toBe('rush');
  });
  it('adds heat for the whole list, and for calling the sealing confirmed', () => {
    expect(reaction([], 'all')).toBe(1);
    expect(reaction([], 'ilen')).toBe(0);
    expect(reaction([p('noAlarm', 'contradicted', 'ev.bulletin')], 'none')).toBe(1);
    expect(reaction([p('tonight', 'confirmed', 'ev.audio')], 'none')).toBe(1);
    expect(reaction([p('closed', 'confirmed', 'ev.strip'), p('onUs', 'confirmed', 'ev.slip')], 'none')).toBe(0);
  });
});

describe('the chime notice on the board', () => {
  const facts = [{ id: 'chime', origin: 'station-notice', bearsOn: { c: 'unsettled' as const }, positionOnly: true }];
  const after = (first: Rating, then: Rating) => {
    let b = collect(emptyBoard(), 'chime');
    b = rate(b, 'c', first, facts).board;
    b = examine(b, 'chime');
    return [b.errata.length, rate(b, 'c', then, facts)] as const;
  };
  it('earns nothing just by being read', () => expect(after('likely', 'likely')[0]).toBe(0));
  it('earns an erratum when you back off a position you held', () => {
    for (const [from, to] of [['likely', 'open'], ['established', 'likely'], ['likely', 'unproven']] as const) {
      expect(after(from, to)[1].erratum?.promptedBy, `${from} to ${to}`).toBe('chime');
    }
  });
  it('earns none from an open question, which held no position', () => expect(after('open', 'unproven')[1].erratum).toBeNull());
});

const placed = () => SORTED.reduce((d: Draft, id) => sort(d, id, 'unknown'), emptyDraft());

describe('the notice draft', () => {
  it('is not ready until all six are placed and every definite one is pinned', () => {
    const five = SORTED.slice(1).reduce((d: Draft, id) => sort(d, id, 'unknown'), emptyDraft());
    expect(ready(five)).toBe(false);
    expect(ready(placed())).toBe(true);
    const bare = sort(placed(), 'closed', 'confirmed');
    expect(ready(bare)).toBe(false);
    expect(ready(togglePin(bare, 'closed', 'ev.relayPost'))).toBe(true);
    expect(ready(sort(placed(), 'onlyAlarm', 'contradicted'))).toBe(false);
  });
  it('drops the old source’s pins when you change source', () => {
    let d = chooseSource(placed(), 'ev.strip');
    d = togglePin(togglePin(sort(d, 'closed', 'confirmed'), 'closed', 'ev.strip'), 'closed', 'ev.relayPost');
    d = chooseSource(d, 'ev.slip');
    expect([d.source, d.pins.closed]).toEqual(['ev.slip', ['ev.relayPost']]);
  });
  it('pins and unpins', () => {
    const d = togglePin(emptyDraft(), 'closed', 'ev.strip');
    expect(togglePin(d, 'closed', 'ev.strip').pins.closed).toEqual([]);
  });
  it('posts one to three statements and no more', () => {
    expect(canPost(placed())).toBe(false);
    const three = (['closed', 'noAlarm', 'tonight'] as const).reduce(togglePost, placed());
    expect(togglePost(three, 'onUs').posted).toEqual(['closed', 'noAlarm', 'tonight']);
    expect(togglePost(three, 'noAlarm').posted).toEqual(['closed', 'tonight']);
    expect(canPost(three)).toBe(true);
  });
  it('takes saying the evidence is not enough as a statement in its own right', () => {
    const d = togglePost(placed(), 'insufficient');
    expect(canPost(d)).toBe(true);
    expect(postsOf(d)).toEqual([{ statement: 'insufficient', heading: 'unknown', pins: [] }]);
    for (const stage of [2, 3, 4] as const) expect(resultOf(stage, postsOf(d), 'none')).toBe(resultOf(stage, [], 'none'));
    expect(overreached(postsOf(d))).toEqual([]);
  });
  it('names what was said with more certainty than the pins carry', () => {
    expect(overreached([p('closed', 'confirmed', 'ev.relayPost'), p('noAlarm', 'confirmed', 'ev.slip'), p('tonight', 'assumed')]))
      .toEqual(['closed']);
  });
  it('counts the post and its author’s account as one origin', () => {
    const facts = [{ id: 'ev.relayPost', origin: 'tam', bearsOn: {} }, { id: 'ev.tamAccount', origin: 'tam', bearsOn: {} },
      { id: 'ev.strip', origin: 'door-recorder', bearsOn: {} }];
    expect(originsPinned(['ev.relayPost', 'ev.tamAccount'], facts)).toBe(1);
    expect(originsPinned(['ev.relayPost', 'ev.strip'], facts)).toBe(2);
    expect(originsPinned([], facts)).toBe(0);
  });
});
