import { describe, expect, it } from 'vitest';
import { localizeMonthBadge } from '../lib/dates';
import { buildMonthCells, fromDateTimeValue, isPastDay, toDateTimeValue, toHour12, toHour24 } from '../lib/dateTimeValue';

describe('date time value', () => {
  it('round-trips a local date and time', () => {
    const value = '2026-11-28T19:15';
    expect(toDateTimeValue(fromDateTimeValue(value)!)).toBe(value);
  });

  it('builds a Sunday-first November 2026 grid', () => {
    const cells = buildMonthCells(2026, 11);
    expect(cells[0]).toBe(1);
    expect(cells[27]).toBe(28);
    expect(cells.length % 7).toBe(0);
  });

  it('marks days before today as past and keeps today open', () => {
    const now = new Date(2026, 11, 1, 18, 30);
    expect(isPastDay(2026, 11, 30, now)).toBe(true);
    expect(isPastDay(2026, 12, 1, now)).toBe(false);
    expect(isPastDay(2026, 12, 2, now)).toBe(false);
  });

  it('converts 7 PM to 19 and back', () => {
    expect(toHour24(7, 'PM')).toBe(19);
    expect(toHour12(19)).toEqual({ hour: 7, period: 'PM' });
    expect(toHour24(12, 'AM')).toBe(0);
    expect(toHour24(12, 'PM')).toBe(12);
  });
});

describe('localizeMonthBadge', () => {
  it('returns Hindi short months only for the hi locale', () => {
    expect(localizeMonthBadge('Dec', 'hi')).toBe('दिस');
    expect(localizeMonthBadge('Dec', 'en')).toBe('Dec');
    expect(localizeMonthBadge(null, 'hi')).toBeNull();
  });
});
