import type { Chapter } from './types';

export function validate(c: Chapter): string[] {
  const problems: string[] = [];
  const evidence = new Set(c.evidence.map((e) => e.id));
  const roots = [...[c.account, c.opening].filter((x) => x !== undefined), ...c.hotspots.flatMap((h) => [h.node, h.revisit])];
  const seen = new Set<string>();
  const queue = [...roots];

  while (queue.length) {
    const id = queue.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const node = c.nodes[id];
    if (!node) { problems.push(`missing node ${id}`); continue; }
    for (const ch of node.choices) {
      const outcomes = ch.check ? [ch.check.onSuccess, ch.check.onFailure] : [{ next: ch.next, effects: ch.effects ?? [] }];
      for (const o of outcomes) {
        if (o.next) queue.push(o.next);
        for (const e of o.effects) {
          if ('evidenceId' in e && !evidence.has(e.evidenceId)) problems.push(`${ch.id}: unknown evidence ${e.evidenceId}`);
        }
      }
    }
  }
  for (const [key, node] of Object.entries(c.nodes)) {
    if (key !== node.id) problems.push(`node ${key} has id ${node.id}`);
    if (!seen.has(key)) problems.push(`unreachable node ${key}`);
    if (node.says && node.speaker === 'narrator') problems.push(`${key}: speech with no speaker`);
  }
  const ids = Object.values(c.nodes).flatMap((n) => n.choices.map((ch) => ch.id));
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`duplicate choice ${id}`);
  for (const claim of c.claims) {
    if (!c.evidence.some((e) => claim.id in e.bearsOn)) problems.push(`no evidence bears on ${claim.id}`);
  }
  return problems;
}

/** Words the player can read. Identifiers are not counted. */
export function wordCount(c: Chapter): number {
  const skip = new Set(['id', 'next', 'speaker', 'node', 'revisit', 'account', 'opening', 'requires', 'unless', 'effects',
    'bearsOn', 'knownWith', 'origin', 'attribute', 'claimId', 'type']);
  const count = (v: unknown, key = ''): number => {
    if (skip.has(key)) return 0;
    if (typeof v === 'string') return v.split(/\s+/).filter(Boolean).length;
    if (v && typeof v === 'object') {
      return Object.entries(v).reduce((n, [k, x]) => n + count(x, k), 0);
    }
    return 0;
  };
  return count(c);
}
