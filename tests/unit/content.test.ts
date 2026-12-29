import { describe, expect, it } from 'vitest';
import { chapter1 as c } from '../../src/content/chapter1';
import { validate, wordCount } from '../../src/content/validate';
import type { Choice } from '../../src/content/types';
import type { Effect, Faction } from '../../src/engine/types';

const factions: Faction[] = ['harmony', 'frequency', 'witnesses'];
const choices: Choice[] = Object.values(c.nodes).flatMap((n) => n.choices);
const effectsOf = (ch: Choice): Effect[][] =>
  ch.check ? [ch.check.onSuccess.effects, ch.check.onFailure.effects] : [ch.effects ?? []];
const trust = (list: Effect[], f: Faction) =>
  list.reduce((n, e) => n + (e.type === 'trust' && e.faction === f ? e.amount : 0), 0);
const isAccount = (ch: Choice) => ch.id.startsWith('account.');
const collectedBy = (id: string) =>
  choices.filter((ch) => !ch.check && (ch.effects ?? []).some((e) => e.type === 'collect' && e.evidenceId === id));

describe('chapter 1', () => {
  it('has no broken links, unreachable nodes or missing evidence', () => expect(validate(c)).toEqual([]));
  it('names every item a choice can hand you', () => {
    const given = choices.flatMap((ch) => effectsOf(ch).flat()).flatMap((e) => (e.type === 'item' ? [e.itemId] : []));
    expect(given.length).toBeGreaterThan(0);
    for (const id of given) expect(c.items.find((i) => i.id === id)?.name, id).toBeTruthy();
  });
  it('never locks evidence behind a roll', () => {
    for (const e of c.evidence) expect(collectedBy(e.id).length, e.id).toBeGreaterThan(0);
  });
  it('gives every claim contrary or qualifying evidence after the first pass', () => {
    for (const claim of c.claims) {
      const later = c.evidence.filter((e) =>
        ['contradicts', 'unsettled'].includes(e.bearsOn[claim.id]) &&
        collectedBy(e.id).every((ch) => ch.requires?.includes('first-pass')));
      expect(later.length, claim.id).toBeGreaterThan(0);
    }
  });
  it('gives at most 1 trust per faction before the account choice, which gives 3', () => {
    for (const f of factions) {
      const before = choices.filter((ch) => !isAccount(ch))
        .reduce((n, ch) => n + Math.max(...effectsOf(ch).map((l) => trust(l, f))), 0);
      expect(before, f).toBeLessThanOrEqual(1);
      expect(trust(choices.find((ch) => ch.id === `account.${f}`)!.effects!, f)).toBe(3);
    }
  });
  it('frames the revisit, the characters and the front page differently in each lens', () => {
    const variants = [c.nodes['revisit.screen'].narration, c.nodes['revisit.juno'].narration,
      ...c.people.map((p) => p.description)];
    for (const v of variants) expect(new Set([v.mixed, v.harmony, v.frequency, v.witnesses]).size).toBe(4);
    for (const f of factions) expect(c.frontPages![f]!.headline).not.toBe(c.frontPages!.mixed.headline);
  });
  it('gives each lens its own clue', () => {
    const screen = c.nodes['revisit.screen'].narration;
    expect(screen.harmony).toContain('03:09');
    expect(screen.frequency).toContain('Ilen Saar');
    expect(screen.witnesses).toContain('40 seconds');
  });
  it('natural rolls add colour without adding story facts', () => {
    const text = choices.flatMap((ch) => (ch.check ? [ch.check.twenty, ch.check.one] : [])).join(' ');
    expect(text).not.toMatch(/drawing|TOVI|reflection|someone/i);
  });
  it('is between 1,500 and 2,100 words', () => {
    expect(wordCount(c)).toBeGreaterThanOrEqual(1500);
    expect(wordCount(c)).toBeLessThanOrEqual(2100);
  });
});
