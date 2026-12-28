import { describe, expect, it } from 'vitest';
import { clampReputation, lensFor, view } from '../../src/engine/lens';

const trust = (harmony: number, frequency: number, witnesses: number) => ({ harmony, frequency, witnesses });

describe('lens', () => {
  it('is mixed at zero', () => expect(lensFor(trust(0, 0, 0))).toBe('mixed'));
  it('stays mixed on a lead of 1', () => expect(lensFor(trust(2, 1, 0))).toBe('mixed'));
  it('takes the leader on a lead of 2', () => expect(lensFor(trust(1, 3, 0))).toBe('frequency'));
  it('is mixed on a tie at the top', () => expect(lensFor(trust(4, 0, 4))).toBe('mixed'));
  it('can change back', () => {
    expect(lensFor(trust(3, 0, 0))).toBe('harmony');
    expect(lensFor(trust(3, 0, 2))).toBe('mixed');
    expect(lensFor(trust(3, 0, 5))).toBe('witnesses');
  });
  it('falls back to the mixed text for a missing variant', () => {
    const v = { mixed: 'a door', harmony: 'a protocol' };
    expect(view(v, 'harmony')).toBe('a protocol');
    expect(view(v, 'witnesses')).toBe('a door');
    expect(view(v, 'mixed')).toBe('a door');
  });
  it('clamps reputation to -3..3', () => {
    expect([clampReputation(5), clampReputation(-9), clampReputation(1)]).toEqual([3, -3, 1]);
  });
});
