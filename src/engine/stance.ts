export type Stance = 'open' | 'closed' | 'wary';

/** How KAI regards you after the hideout. Carried into Chapter 3. */
export const stanceOf = (flags: Record<string, true>): Stance =>
  flags['kai-pulled'] ? 'open' : flags['kai-failed'] ? 'closed' : 'wary';
