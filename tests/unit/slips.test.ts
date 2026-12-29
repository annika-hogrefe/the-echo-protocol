import { describe, expect, it } from 'vitest';
import { allPlaced, pin } from '../../src/engine/slips';
import { newGame, reducer } from '../../src/state/reducer';

const origins = { s1: 'tam', s2: 'tam', s3: 'tam', s4: 'tam', s5: 'echo', s6: 'echo' };
const right = { s1: 'a', s2: 'a', s3: 'a', s4: 'a', s5: 'b', s6: 'b' } as const;

describe('the slips', () => {
  it('accepts the two origins in either stack', () => {
    expect(pin(origins, right)).toEqual({ ok: true });
    expect(pin(origins, { s1: 'b', s2: 'b', s3: 'b', s4: 'b', s5: 'a', s6: 'a' })).toEqual({ ok: true });
  });
  it('pulls down the one stray slip', () => {
    expect(pin(origins, { ...right, s2: 'b' })).toEqual({ ok: false, wrong: 's2' });
    expect(pin(origins, { ...right, s6: 'a' })).toEqual({ ok: false, wrong: 's6' });
  });
  it('does not accept everything in one stack', () =>
    expect(pin(origins, { s1: 'a', s2: 'a', s3: 'a', s4: 'a', s5: 'a', s6: 'a' })).toEqual({ ok: false, wrong: 's5' }));
  it('knows when a slip is still loose', () => {
    expect(allPlaced(Object.keys(origins), right)).toBe(true);
    const { s3, ...missing } = right;
    expect(allPlaced(Object.keys(origins), missing)).toBe(false);
  });
  it('remembers where you put a slip, and lets you move it', () => {
    const once = reducer(newGame('Rin', 'auditor'), { type: 'slip', id: 'slip.1', stack: 'a', total: 6 }, []);
    expect(reducer(once, { type: 'slip', id: 'slip.1', stack: 'b', total: 6 }, []).slips).toEqual({ 'slip.1': 'b' });
  });
});

describe('a slip pulled down', () => {
  it('is loose again, and the wall remembers you have read them all', () => {
    let s = newGame('Rin', 'auditor');
    s = reducer(s, { type: 'slip', id: 'x', stack: 'a', total: 1 }, []);
    s = reducer(s, { type: 'slip', id: 'x', stack: null, total: 1 }, []);
    expect([s.slips, s.flags['slips-placed']]).toEqual([{}, true]);
  });
});

describe('every wrong arrangement', () => {
  it('pulls down a slip that really does share its stack with another origin', () => {
    const ids = Object.keys(origins) as (keyof typeof origins)[];
    for (let n = 0; n < 64; n++) {
      const at = Object.fromEntries(ids.map((id, i) => [id, (n >> i) & 1 ? 'a' : 'b'])) as Record<string, 'a' | 'b'>;
      const out = pin(origins, at);
      if (out.ok) continue;
      const stack = ids.filter((id) => at[id] === at[out.wrong]);
      const mixed = stack.some((id) => origins[id] !== origins[out.wrong as keyof typeof origins]);
      // Two tidy stacks of one origin cannot happen with two stacks, so there is always a mixed one.
      expect(mixed, `${JSON.stringify(at)} pulled ${out.wrong}`).toBe(true);
    }
  });
});
