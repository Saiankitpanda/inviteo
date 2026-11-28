import { describe, expect, it } from 'vitest';
import { buildMonthCells, fromDateTimeValue, toDateTimeValue, toHour12, toHour24 } from '../lib/dateTimeValue';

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

  it('converts 7 PM to 19 and back', () => {
    expect(toHour24(7, 'PM')).toBe(19);
    expect(toHour12(19)).toEqual({ hour: 7, period: 'PM' });
    expect(toHour24(12, 'AM')).toBe(0);
    expect(toHour24(12, 'PM')).toBe(12);
  });
});
