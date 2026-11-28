import { describe, expect, it } from 'vitest';
import {
  addedSectionCount,
  draftSavedLabel,
  emptyCreateValues,
  essentialsComplete,
  essentialsErrors,
  sectionStatus,
} from '../lib/createEventDraft';

describe('create event form', () => {
  it('keeps essentials incomplete until every required field is set', () => {
    const blank = emptyCreateValues();
    expect(essentialsComplete(blank)).toBe(false);
    expect(essentialsErrors(blank).title).toBeTruthy();
    const ready = {
      ...blank,
      title: 'House party',
      startAt: '2026-12-09T16:00',
      formatChoice: 'in-person' as const,
      locationName: 'Home',
      address: '12 Lake Road',
    };
    expect(essentialsComplete(ready)).toBe(true);
    expect(sectionStatus('essentials', ready)).toBe('done');
  });

  it('does not mark an empty optional section done', () => {
    const values = emptyCreateValues();
    expect(sectionStatus('guide', values)).toBe('not-started');
    expect(addedSectionCount({ ...values, dressCode: 'Come as you are' })).toBe(1);
  });

  it('labels a fresh save as just now', () => {
    const now = Date.parse('2026-11-28T09:00:00.000Z');
    expect(draftSavedLabel(new Date(now).toISOString(), now)).toBe('Draft saved, just now');
    expect(draftSavedLabel(new Date(now - 2 * 60000).toISOString(), now)).toBe('Draft saved, 2 minutes ago');
  });
});
