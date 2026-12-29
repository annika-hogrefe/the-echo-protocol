import { describe, expect, it } from 'vitest';
import { stanceOf } from '../../src/engine/stance';

describe('KAI’s stance', () => {
  it('is open once he pulls the audio, even after a failure', () => expect(stanceOf({ 'kai-failed': true, 'kai-pulled': true })).toBe('open'));
  it('is closed when the talk failed', () => expect(stanceOf({ 'kai-failed': true })).toBe('closed'));
  it('is wary otherwise', () => expect(stanceOf({})).toBe('wary'));
});
