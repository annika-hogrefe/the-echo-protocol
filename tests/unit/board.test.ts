import { describe, expect, it } from 'vitest';
import {
  collect, connect, emptyBoard, examine, hasAdvantage, link, rate, strainedClaims, supportingOrigins, unlink,
} from '../../src/engine/board';
import type { Board, EvidenceFacts } from '../../src/engine/board';

const facts: EvidenceFacts[] = [
  { id: 'clip', origin: 'cut-clip', bearsOn: { shut: 'supports' } },
  { id: 'repost', origin: 'cut-clip', bearsOn: { shut: 'supports' } },
  { id: 'tag', origin: 'hydroponics', bearsOn: { shut: 'supports', empty: 'contradicts' } },
  { id: 'notice', origin: 'echo-record', bearsOn: { empty: 'supports', shut: 'contradicts' } },
  { id: 'reprint', origin: 'echo-record', bearsOn: { shut: 'contradicts' } },
  { id: 'log', origin: 'maintenance', bearsOn: { shut: 'unsettled' } },
  { id: 'late', origin: 'roster', bearsOn: { empty: 'contradicts' } },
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
  it('takes a placed item off one claim and leaves the others', () => {
    const b = supports(supports(gather('tag'), 'shut', 'tag'), 'empty', 'tag');
    expect(unlink(b, 'tag', 'shut').links).toEqual({ 'tag|empty': 'supports' });
    expect(unlink(b, 'tag', 'nothing')).toBe(b);
  });
  it('records a person connection once', () => {
    const b = connect(connect(gather('tag'), 'juno', 'tag', 'held'), 'juno', 'tag', 'held');
    expect(b.people).toEqual([{ personId: 'juno', evidenceId: 'tag', role: 'held' }]);
  });
  it('treats a first rating as no erratum', () => {
    expect(rate(gather('clip'), 'shut', 'likely', facts).erratum).toBeNull();
  });
  it.each(['likely', 'established'] as const)('gives nothing for moving from unproven to %s', (to) => {
    let b = rate(gather('tag'), 'empty', 'unproven', facts).board;
    b = examine(b, 'tag');
    expect(rate(b, 'empty', to, facts).erratum).toBeNull();
  });
  it.each([
    ['likely', 'unproven'], ['established', 'likely'], ['established', 'open'], ['likely', 'open'], ['open', 'unproven'],
  ] as const)('prints an erratum for %s to %s after contrary evidence', (from, to) => {
    const b = examine(rate(gather('tag'), 'empty', from, facts).board, 'tag');
    expect(rate(b, 'empty', to, facts).erratum).toEqual({ claimId: 'empty', from, to, promptedBy: 'tag' });
  });
  it('counts qualifying evidence as well as contrary', () => {
    const b = examine(rate(gather('log'), 'shut', 'established', facts).board, 'log');
    expect(rate(b, 'shut', 'likely', facts).erratum?.promptedBy).toBe('log');
  });
  it('gives nothing when the new evidence only supports', () => {
    const b = examine(rate(gather('tag'), 'shut', 'established', facts).board, 'tag');
    expect(rate(b, 'shut', 'likely', facts).erratum).toBeNull();
  });
  it('gives nothing for doubling down, but still rewards a later retreat', () => {
    let b = examine(rate(gather('tag'), 'empty', 'likely', facts).board, 'tag');
    const doubled = rate(b, 'empty', 'established', facts);
    expect(doubled.erratum).toBeNull();
    expect(rate(doubled.board, 'empty', 'unproven', facts).erratum?.from).toBe('established');
  });
  it('gives nothing when the evidence was already examined', () => {
    let b = examine(gather('tag'), 'tag');
    b = rate(b, 'empty', 'established', facts).board;
    expect(rate(b, 'empty', 'unproven', facts).erratum).toBeNull();
  });
  it('does not treat another copy of the same origin as new', () => {
    let b = examine(gather('notice', 'reprint'), 'notice');
    b = examine(rate(b, 'shut', 'likely', facts).board, 'reprint');
    expect(rate(b, 'shut', 'unproven', facts).erratum).toBeNull();
  });
  it('rewards each claim only once', () => {
    let b = rate(gather('tag', 'late'), 'empty', 'established', facts).board;
    b = rate(examine(b, 'tag'), 'empty', 'likely', facts).board;
    b = rate(examine(b, 'late'), 'empty', 'unproven', facts).board;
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
