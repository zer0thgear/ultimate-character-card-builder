import { describe, expect, it } from 'vitest';
import { expandMacros } from '@/lib/macros';

const ctx = { char: 'Ann', user: 'Bob', random: () => 0.99 };

describe('expandMacros', () => {
  it('replaces names in both styles', () => {
    expect(expandMacros('{{char}} greets {{User}}. <BOT>/<user>', ctx)).toBe('Ann greets Bob. Ann/Bob');
  });

  it('rolls {{random}} with either separator', () => {
    expect(expandMacros('{{random:a,b,c}}', ctx)).toBe('c');
    expect(expandMacros('{{random::x, y::z}}', ctx)).toBe('z');
  });

  it('drops comments and keeps unknown macros', () => {
    expect(expandMacros('a{{// note}}b {{unknown}}', ctx)).toBe('ab {{unknown}}');
  });

  it('fills {{original}} and rolls dice', () => {
    expect(expandMacros('{{original}} extra', { ...ctx, original: 'Base.' })).toBe('Base. extra');
    expect(expandMacros('{{roll:2d6}}', ctx)).toBe('12');
  });

  it('rolls dice the ways SillyTavern accepts them', () => {
    // random 0.99: every die comes up its highest.
    expect(expandMacros('{{roll:20}}', ctx)).toBe('20');
    expect(expandMacros('{{roll:3}} {{roll:d6}} {{roll::1d8}}', ctx)).toBe('3 6 8');
    expect(expandMacros('{{roll:2d6 + 1}} {{roll: 1d4 - 1 }}', ctx)).toBe('13 3');
    expect(expandMacros('{{roll 1d6}} {{ROLL 2d10+2}} {{roll  20 }}', ctx)).toBe('6 22 20');
    // Not dice: left as written.
    expect(expandMacros('{{roll:abc}}|{{roll}}', ctx)).toBe('abc|{{roll}}');
    // A space only spells an argument for roll.
    expect(expandMacros('{{char x}}', ctx)).toBe('{{char x}}');
  });

  it('trims around {{trim}}', () => {
    expect(expandMacros('a   {{trim}}\n b', ctx)).toBe('ab');
  });
});
