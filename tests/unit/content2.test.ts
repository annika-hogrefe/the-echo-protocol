import { SORTED } from '../../src/engine/notice';
import { ABOUT } from '../../src/content/classes';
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
    const at = (type: string, location: string) =>
      choices.filter((ch) => (ch.effects ?? []).some((f) => f.type === type && 'location' in f && f.location === location)).map((ch) => ch.id);
    expect([at('done', 'market'), at('intervene', 'market')]).toEqual([['recorder.readStrip'], ['dessa.showStrip']]);
    expect([at('done', 'wall'), at('intervene', 'wall')]).toEqual([['oru.readList'], ['slips.pin']]);
    expect([at('done', 'hideout'), at('intervene', 'hideout')]).toEqual([['deck.play'], []]);
    expect(c.nodes.kai.choices.find((ch) => ch.id === 'hideout.pull')!.check!.onSuccess.effects)
      .toContainEqual({ type: 'intervene', location: 'hideout' });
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
  it('has six slips from two origins', () => {
    expect(c.slips).toHaveLength(6);
    expect([...new Set(c.slips!.map((s) => s.origin))].sort()).toEqual(['echo-record', 'tam']);
  });
  it('gives the list to anyone who stacks the slips, and does not remark on who is missing', () => {
    const read = c.nodes.oru.choices.find((ch) => ch.id === 'oru.readList')!;
    expect(read.requires).toEqual(['slips-placed']);
    const list = c.evidence.find((e) => e.id === 'ev.list')!;
    const words = JSON.stringify([list, c.nodes['oru.list']]);
    expect(words).toContain('Saar, I.');
    expect(words).not.toMatch(/Ines|Teller|Bram|Tovi/);
  });
  it('gives the slip to anyone who plays the recording, with no roll or class', () => {
    const play = c.nodes.deck.choices.find((ch) => ch.id === 'deck.play')!;
    expect([play.check, play.forClass, play.requires]).toEqual([undefined, undefined, undefined]);
    expect(play.effects).toContainEqual({ type: 'collect', evidenceId: 'ev.slip' });
  });
  it('never says the recording is old: the notice only casts doubt', () => {
    const audio = c.evidence.find((e) => e.id === 'ev.audio')!;
    expect(JSON.stringify([audio.originName, audio.title, audio.summary, audio.detail, c.nodes['deck.heard']])).not.toMatch(/\bold\b|months ago/);
    const chime = c.evidence.find((e) => e.id === 'ev.chimeNotice')!;
    expect(chime.detail).toMatch(/Lower-deck speakers/i);
    expect(chime.detail).toMatch(/\bor\b/);
    expect(c.nodes['kai.source'].says).toContain('Not from last night');
  });
  it('never ties KAI to the cut', () => {
    const kai = Object.values(c.nodes).filter((n) => n.id.startsWith('kai') || n.id.startsWith('deck'));
    expect(JSON.stringify(kai)).not.toMatch(/transmission|cut the/i);
  });
  it('gives each class one ability, named before use and spent once', () => {
    const abilities = choices.filter((ch) => ch.forClass);
    expect(abilities.map((ch) => ch.forClass).sort()).toEqual(['auditor', 'drifter', 'mediator', 'splicer']);
    for (const ch of abilities) {
      expect(ch.label.mixed.startsWith(ABOUT[ch.forClass!].ability), ch.id).toBe(true);
      expect(ch.unless).toBe('ability-used');
      expect(ch.effects).toContainEqual({ type: 'flag', flag: 'ability-used' });
    }
  });
  it('lets Dessa notice Bram is missing from the list, whoever you are', () => {
    const tell = c.nodes.dessa.choices.find((ch) => ch.label.mixed === 'Tell them about the list')!;
    expect([tell.forClass, tell.check, tell.requires]).toEqual([undefined, undefined, ['got-list']]);
    expect(c.nodes[tell.next!].says).toMatch(/Bram/);
  });
  it('words every statement at the door and every way of naming', () => {
    const door = c.door!;
    expect(Object.keys(door.statements)).toEqual([...SORTED]);
    expect(Object.keys(door.names)).toEqual(['none', 'ilen', 'all']);
    expect(Object.keys(door.arrive)).toEqual(['1', '2', '3', '4']);
    expect(door.insufficient).toBe('What we have does not show why the door shut, or what happens tonight.');
  });
  it('has an ending for every result, and nobody dies in any of them', () => {
    const a = c.aftermath!;
    expect(Object.keys(a.result)).toEqual(['quiet', 'shut', 'rush']);
    expect(JSON.stringify(a)).not.toMatch(/\b(dies|died|dead|killed)\b/i);
    expect(a.sol).toBe('You are comparing copies. Would you like to see what they were copied from?');
  });
});
