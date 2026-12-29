import { describe, expect, it } from 'vitest';
import { isOpen } from '../../src/engine/choices';

const player = { classId: 'auditor' as const, flags: {}, usedChoices: {} };

describe('which choices are offered', () => {
  it('shows a class choice only to that class', () => {
    expect(isOpen({ id: 'a', forClass: 'auditor' }, player)).toBe(true);
    expect(isOpen({ id: 'a', forClass: 'splicer' }, player)).toBe(false);
  });
  it('waits for what it requires and goes once its flag is set', () => {
    expect(isOpen({ id: 'a', requires: ['x'] }, player)).toBe(false);
    expect(isOpen({ id: 'a', unless: 'x' }, { ...player, flags: { x: true } })).toBe(false);
  });
  it('offers a roll only once', () =>
    expect(isOpen({ id: 'a', check: {} }, { ...player, usedChoices: { a: true } })).toBe(false));
});
