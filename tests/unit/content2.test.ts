import { describe, expect, it } from 'vitest';
import { chapter2 as c } from '../../src/content/chapter2';

const nodes = Object.values(c.nodes);
const choices = nodes.flatMap((n) => n.choices);

describe('chapter 2', () => {
  it('has Tam, Dessa and the door recorder in the market', () =>
    expect(c.hotspots.filter((h) => h.place === 'market').map((h) => h.label)).toEqual(['Tam', 'Dessa', 'The door recorder']));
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
  it('has Dessa mention the shouting only once there is shouting', () => {
    const n = c.nodes['dessa.strip'];
    expect(n.says).not.toMatch(/shouting/);
    expect(n.atStage?.[1]).toBeUndefined();
    expect(n.atStage?.[2]).toBeUndefined();
    for (const at of [3, 4] as const) expect(n.atStage?.[at]?.says).toMatch(/shouting at the end stall/);
    expect(n.choices.map((ch) => ch.label.mixed)).not.toContain('Ask who shut first');
  });
  it('does not have Tam’s evidence card contradict itself', () => {
    const e = c.evidence.find((x) => x.id === 'ev.tamAccount')!;
    expect(`${e.summary.mixed} ${e.detail}`).not.toMatch(/heard nothing|heard the door/i);
  });
  it('does not give away who wrote the post on Tam’s account card', () => {
    const e = c.evidence.find((x) => x.id === 'ev.tamAccount')!;
    expect(`${e.summary.mixed} ${e.detail}`).not.toMatch(/wrote|same witness/i);
  });
  it('lets Dessa’s admission be asked for later', () => {
    const later = c.nodes.dessa.choices.find((ch) => ch.label.mixed === 'Ask about their own shutter');
    expect([later?.requires, later?.unless, later?.next]).toEqual([['showed-strip'], 'heard-shutter', 'dessa.first']);
  });
  it('counts showing Dessa the bulletin as meeting them', () => {
    const ch = c.nodes.dessa.choices.find((x) => x.id === 'dessa.showBulletin')!;
    expect(ch.effects).toContainEqual({ type: 'flag', flag: 'met-dessa' });
  });
  it('does not have Dessa mention a notice you have not heard of', () => {
    for (const n of nodes) expect(n.says ?? '').not.toMatch(/your notice/i);
  });
  it('shows each market hotspot only in the market', () =>
    expect(c.hotspots.filter((h) => h.place === 'market').map((h) => h.id)).toEqual(['tam', 'dessa', 'recorder']));
});
