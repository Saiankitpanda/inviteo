import { describe, it, expect } from 'vitest';
import { badgeMonth, badgeDay, formatEventWhen, clientTimeZone } from '../lib/dates';

describe('dates — badgeMonth', () => {
  it('returns UTC month when no zone is given', () => {
    // 20:00 UTC on Dec 20 rolls into Dec 21 in zones east of UTC+4.
    expect(badgeMonth('2026-12-20T20:00:00Z')).toBe('Dec');
  });

  it('honours an explicit timezone', () => {
    expect(badgeMonth('2026-12-20T20:00:00Z', 'Asia/Kolkata')).toBe('Dec');
    expect(badgeMonth('2026-12-12T19:30:00.000Z', 'Asia/Kolkata')).toBe('Dec');
  });

  it('returns null for missing or invalid input', () => {
    expect(badgeMonth(undefined)).toBeNull();
    expect(badgeMonth('not-a-date')).toBeNull();
  });
});

describe('dates — badgeDay', () => {
  it('returns the UTC day when no zone is given', () => {
    expect(badgeDay('2026-12-20T20:00:00Z')).toBe('20');
  });

  it('honours an explicit timezone (crosses midnight in IST)', () => {
    expect(badgeDay('2026-12-12T19:30:00.000Z', 'Asia/Kolkata')).toBe('13');
  });

  it('returns null for missing or invalid input', () => {
    expect(badgeDay(undefined)).toBeNull();
    expect(badgeDay('nope')).toBeNull();
  });
});

describe('dates — formatEventWhen', () => {
  it('formats deterministically in the given zone', () => {
    expect(formatEventWhen('2026-12-12T19:30:00.000Z', 'Asia/Kolkata')).toContain('Dec 13');
  });

  it('falls back to UTC and to raw input', () => {
    expect(formatEventWhen('2026-12-05T19:00:00Z')).toContain('Dec 5');
    expect(formatEventWhen(undefined)).toBe('Date & time TBA');
  });
});

describe('dates — clientTimeZone', () => {
  it('returns a non-empty IANA zone string', () => {
    expect(typeof clientTimeZone()).toBe('string');
    expect(clientTimeZone().length).toBeGreaterThan(0);
  });
});
