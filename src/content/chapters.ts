import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import type { Chapter } from './types';

export type ChapterNo = 1 | 2;

const parts: Record<ChapterNo, Chapter> = { 1: chapter1, 2: chapter2 };

/** This chapter's scenes, with everything the player could be carrying from earlier ones. */
const story = (n: ChapterNo, earlier: Chapter[]): Chapter => {
  const all = [...earlier, parts[n]];
  return {
    ...parts[n],
    openingClaim: parts[n].claims[0]?.id,
    evidence: all.flatMap((c) => c.evidence),
    claims: all.flatMap((c) => c.claims),
    people: all.flatMap((c) => c.people),
    items: all.flatMap((c) => c.items),
  };
};

const stories: Record<ChapterNo, Chapter> = { 1: story(1, []), 2: story(2, [chapter1]) };

export const storyFor = (n: ChapterNo): Chapter => stories[n];
