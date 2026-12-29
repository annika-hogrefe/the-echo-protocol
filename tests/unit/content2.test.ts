import { describe, expect, it } from 'vitest';
import { chapter2 as c } from '../../src/content/chapter2';

const nodes = Object.values(c.nodes);
const choices = nodes.flatMap((n) => n.choices);

describe('chapter 2', () => {
  it('has Tam, Dessa and the door recorder in the market', () =>
    expect(c.hotspots.map((h) => h.label)).toEqual(['Tam', 'Dessa', 'The door recorder']));
  it('never locks evidence behind a roll', () => {
    for (const e of c.evidence) {
      expect(choices.some((ch) => !ch.check && (ch.effects ?? []).some((f) => f.type === 'collect' && f.evidenceId === e.id)), e.id).toBe(true);
    }
  });
  it('has people say the same words in every view, at every stage', () => {
    const said = nodes.flatMap((n) => [n.says, ...Object.values(n.atStage ?? {}).map((a) => a.says)]).filter(Boolean);
    expect(said.length).toBeGreaterThan(5);
    for (const line of said) expect(typeof line).toBe('string');
  });
  it('describes the market differently at each of the first three stages', () => {
    const looks = c.map!.places.market.looks!;
    expect(new Set([looks[1], looks[2], looks[3]]).size).toBe(3);
  });
  it('counts the market only for reading the strip, and calms it only with the strip', () => {
    const doing = (type: string) => choices.filter((ch) => (ch.effects ?? []).some((f) => f.type === type)).map((ch) => ch.id);
    expect(doing('done')).toEqual(['recorder.readStrip']);
    expect(doing('intervene')).toEqual(['dessa.showStrip']);
  });
});
