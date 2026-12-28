import { describe, expect, it } from 'vitest';
import { CLASSES, better, rollCheck } from '../../src/engine/checks';
import type { CheckSpec } from '../../src/engine/checks';

const attrs = { logic: 3, empathy: 0, signal: 1, presence: -1, resolve: 2 };
const spec: CheckSpec = { attribute: 'logic', dc: 12, evidenceBonus: 0, advantage: false };
/** A random source that makes the d20 show the given faces in order. */
const faces = (...f: number[]) => { let i = 0; return () => (f[i++] - 1) / 20; };

describe('D20 checks', () => {
  it('adds attribute and evidence bonus', () => {
    const r = rollCheck({ ...spec, evidenceBonus: 2 }, attrs, faces(10));
    expect([r.kept, r.modifier, r.total]).toEqual([10, 5, 15]);
  });
  it('meeting the difficulty succeeds', () => {
    expect(rollCheck(spec, attrs, faces(9)).success).toBe(true);
    expect(rollCheck(spec, attrs, faces(8)).success).toBe(false);
  });
  it('advantage rolls two and keeps the higher', () => {
    const r = rollCheck({ ...spec, advantage: true }, attrs, faces(4, 17));
    expect(r.dice).toEqual([4, 17]);
    expect(r.kept).toBe(17);
  });
  it('flags natural 20 and 1 without forcing the outcome', () => {
    expect(rollCheck(spec, attrs, faces(20)).natural).toBe('twenty');
    const hard = rollCheck({ ...spec, dc: 18, attribute: 'presence' }, attrs, faces(1));
    expect([hard.natural, hard.success]).toEqual(['one', false]);
  });
  it('a second look keeps the better of the two', () => {
    const first = rollCheck(spec, attrs, faces(12));
    const worse = rollCheck(spec, attrs, faces(3));
    expect(better(first, worse)).toEqual([first, worse]);
    expect(better(worse, first)).toEqual([first, worse]);
  });
  it('maps the random range onto 1 to 20', () => {
    expect(rollCheck(spec, attrs, () => 0).kept).toBe(1);
    expect(rollCheck(spec, attrs, () => 0.999999).kept).toBe(20);
  });
  it('class table matches the design document', () => {
    const row = (c: keyof typeof CLASSES) => {
      const a = CLASSES[c];
      return [a.logic, a.empathy, a.signal, a.presence, a.resolve];
    };
    expect(row('auditor')).toEqual([3, 0, 1, -1, 2]);
    expect(row('mediator')).toEqual([0, 3, -1, 2, 1]);
    expect(row('splicer')).toEqual([2, 0, 3, -1, 1]);
    expect(row('drifter')).toEqual([-1, 2, 1, 3, 0]);
  });
});
