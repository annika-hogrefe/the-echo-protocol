import { describe, expect, it } from 'vitest';
import {
  collect, connect, emptyBoard, examine, hasAdvantage, link, rate, strainedClaims, supportingOrigins,
} from '../../src/engine/board';
import type { Board, EvidenceFacts } from '../../src/engine/board';

const facts: EvidenceFacts[] = [
  { id: 'clip', origin: 'cut-clip', bearsOn: { shut: 'supports' } },
  { id: 'repost', origin: 'cut-clip', bearsOn: { shut: 'supports' } },
  { id: 'tag', origin: 'hydroponics', bearsOn: { shut: 'supports', empty: 'contradicts' } },
  { id: 'notice', origin: 'echo-record', bearsOn: { empty: 'supports' } },
];
const gather = (...ids: string[]) => ids.reduce((b, id) => collect(b, id), emptyBoard());
const supports = (b: Board, claim: string, ...ids: string[]) =>
  ids.reduce((acc, id) => link(acc, id, claim, 'supports'), b);

describe('evidence board', () => {
  it('counts the same origin once', () => {
    const b = supports(gather('clip', 'repost'), 'shut', 'clip', 'repost');
    expect(supportingOrigins(b, 'shut', facts)).toBe(1);
    expect(hasAdvantage(b, 'shut', facts)).toBe(false);
  });
  it('gives advantage for two origins', () => {
    const b = supports(gather('clip', 'tag'), 'shut', 'clip', 'tag');
    expect(hasAdvantage(b, 'shut', facts)).toBe(true);
  });
  it('gets nothing from a support link the story disagrees with', () => {
    const b = supports(gather('tag', 'notice'), 'empty', 'tag', 'notice');
    expect(supportingOrigins(b, 'empty', facts)).toBe(1);
  });
  it('ignores a link to uncollected evidence', () => {
    const b = emptyBoard();
    expect(link(b, 'clip', 'shut', 'supports')).toEqual(b);
    expect(connect(b, 'juno', 'tag', 'held')).toEqual(b);
    expect(examine(b, 'clip')).toEqual(b);
  });
  it('records a person connection once', () => {
    const b = connect(connect(gather('tag'), 'juno', 'tag', 'held'), 'juno', 'tag', 'held');
    expect(b.people).toEqual([{ personId: 'juno', evidenceId: 'tag', role: 'held' }]);
  });
  it('treats a first rating as no erratum', () => {
    expect(rate(gather('clip'), 'shut', 'likely', facts).erratum).toBeNull();
  });
  it('prints an erratum when a rating rises after new evidence', () => {
    let b = rate(gather('tag'), 'shut', 'unproven', facts).board;
    b = examine(b, 'tag');
    expect(rate(b, 'shut', 'likely', facts).erratum).toEqual(
      { claimId: 'shut', from: 'unproven', to: 'likely', promptedBy: 'tag' });
  });
  it('prints one when a rating falls, too', () => {
    let b = rate(gather('tag'), 'empty', 'established', facts).board;
    b = examine(b, 'tag');
    expect(rate(b, 'empty', 'unproven', facts).erratum?.to).toBe('unproven');
  });
  it('prints none without newer evidence', () => {
    let b = examine(gather('tag'), 'tag');
    b = rate(b, 'empty', 'established', facts).board;
    expect(rate(b, 'empty', 'unproven', facts).erratum).toBeNull();
  });
  it('earns only one however often the player flips', () => {
    let b = rate(gather('tag', 'clip'), 'shut', 'unproven', facts).board;
    b = rate(examine(b, 'tag'), 'shut', 'likely', facts).board;
    b = rate(examine(b, 'clip'), 'shut', 'unproven', facts).board;
    b = rate(b, 'shut', 'likely', facts).board;
    expect(b.errata).toHaveLength(1);
  });
  it('calls established-against-examined-evidence strained', () => {
    let b = rate(gather('tag'), 'empty', 'established', facts).board;
    expect(strainedClaims(b, facts)).toEqual([]);
    b = examine(b, 'tag');
    expect(strainedClaims(b, facts)).toEqual(['empty']);
  });
  it('never calls an open question strained', () => {
    const b = rate(examine(gather('tag'), 'tag'), 'empty', 'open', facts).board;
    expect(strainedClaims(b, facts)).toEqual([]);
  });
});
