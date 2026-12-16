import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addDays,
  formatDate,
  formatDateTime,
  formatDayName,
  formatTime,
  isBeforeToday,
  monthRange,
  parseIsoDate,
  todayWib,
} from './dates';

afterEach(() => {
  vi.useRealTimers();
});

describe('todayWib', () => {
  it('uses the next WIB date from 17:00 UTC onward', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-16T16:59:00.000Z'));
    expect(todayWib()).toBe('2026-11-16');

    vi.setSystemTime(new Date('2026-11-16T17:00:00.000Z'));
    expect(todayWib()).toBe('2026-11-17');

    vi.setSystemTime(new Date('2026-11-16T23:59:59.999Z'));
    expect(todayWib()).toBe('2026-11-17');
  });
});

describe('date formatting', () => {
  it('formats a calendar date and its Indonesian day name', () => {
    expect(formatDate('2026-11-16')).toBe('16 Nov 2026');
    expect(formatDayName('2026-11-16')).toBe('Senin');
  });

  it('formats times with and without seconds', () => {
    expect(formatTime('08:30')).toBe('08:30');
    expect(formatTime('08:30:45')).toBe('08:30');
  });

  it('formats a timestamp in WIB across the UTC date boundary', () => {
    expect(formatDateTime('2026-11-15T17:30:00.000Z')).toBe('16 Nov 2026, 00:30');
  });
});

describe('calendar date helpers', () => {
  it('returns the first and last day of the month, including leap February', () => {
    expect(monthRange('2024-02-12')).toEqual({ from: '2024-02-01', to: '2024-02-29' });
    expect(monthRange('2026-11-16')).toEqual({ from: '2026-11-01', to: '2026-11-30' });
  });

  it('adds days across month boundaries and leap day', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-29', 1)).toBe('2024-03-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('parses only valid ISO calendar dates', () => {
    expect(parseIsoDate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseIsoDate('2023-02-29')).toBeNull();
    expect(parseIsoDate('2026-2-09')).toBeNull();
  });

  it('compares calendar dates with today in WIB', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-16T17:00:00.000Z'));

    expect(isBeforeToday('2026-11-16')).toBe(true);
    expect(isBeforeToday('2026-11-17')).toBe(false);
    expect(isBeforeToday('2026-11-18')).toBe(false);
  });
});
