import { describe, expect, it } from 'vitest';
import { cn, emptyToNull, escapeLike } from './utils';

describe('cn', () => {
  it('merges conflicting Tailwind classes and joins conditional values', () => {
    expect(cn('px-2', false && 'hidden', 'px-4 text-sm')).toBe('px-4 text-sm');
  });
});

describe('escapeLike', () => {
  it('escapes backslash and SQL LIKE wildcards', () => {
    expect(escapeLike(String.raw`a\b%_`)).toBe(String.raw`a\\b\%\_`);
  });
});

describe('emptyToNull', () => {
  it('converts an empty string to null and preserves non-empty values', () => {
    expect(emptyToNull('')).toBeNull();
    expect(emptyToNull('  ')).toBe('  ');
    expect(emptyToNull('value')).toBe('value');
  });
});
