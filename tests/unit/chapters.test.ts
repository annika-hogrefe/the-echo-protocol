import { describe, expect, it } from 'vitest';
import { chapter1 } from '../../src/content/chapter1';
import { chapter2 } from '../../src/content/chapter2';
import { storyFor } from '../../src/content/chapters';
import type { Chapter } from '../../src/content/types';
import { validate } from '../../src/content/validate';

describe('the story across chapters', () => {
  it('keeps Chapter 1 evidence, claims, people and items in Chapter 2', () => {
    for (const key of ['evidence', 'claims', 'people', 'items'] as const) {
      expect(storyFor(2)[key].map((x) => x.id)).toEqual(expect.arrayContaining(storyFor(1)[key].map((x) => x.id)));
    }
    expect(storyFor(2).claims).toHaveLength(5);
  });
  it('plays one chapter’s scenes at a time', () => {
    expect(storyFor(1).nodes).toBe(chapter1.nodes);
    expect(storyFor(2).nodes).toBe(chapter2.nodes);
  });
  it('uses no id twice across chapters', () => {
    const ids = (c: Chapter) => [...Object.keys(c.nodes), ...c.evidence.map((e) => e.id), ...c.claims.map((x) => x.id),
      ...Object.values(c.nodes).flatMap((n) => n.choices.map((ch) => ch.id))];
    const all = [...ids(chapter1), ...ids(chapter2)];
    expect(new Set(all).size).toBe(all.length);
  });
  it('has no broken links or missing evidence in Chapter 2', () => expect(validate(chapter2)).toEqual([]));
});
