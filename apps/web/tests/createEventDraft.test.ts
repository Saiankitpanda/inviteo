import { describe, expect, it, vi } from 'vitest';
import {
  addedSectionCount,
  coverComplete,
  draftSavedLabel,
  emptyCreateValues,
  essentialsComplete,
  essentialsErrors,
  removeEventDraft,
  sectionStatus,
  upsertEventDraft,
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

  it('requires a cover choice and still allows every other section to stay blank', () => {
    const blank = emptyCreateValues();
    expect(coverComplete(blank)).toBe(false);
    expect(sectionStatus('cover', blank)).toBe('not-started');
    expect(sectionStatus('cover', { ...blank, styleMode: 'predefined' })).toBe('in-progress');
    const ready = {
      ...blank,
      title: 'House party',
      startAt: '2026-12-09T16:00',
      formatChoice: 'in-person' as const,
      locationName: 'Home',
      address: '12 Lake Road',
      styleMode: 'predefined' as const,
      themeId: 'dinner',
    };
    expect(essentialsComplete(ready)).toBe(true);
    expect(coverComplete(ready)).toBe(true);
    expect(coverComplete({ ...blank, styleMode: 'custom', accentColor: '#E4D4F7' })).toBe(true);
    expect(sectionStatus('guide', ready)).toBe('not-started');
    expect(sectionStatus('music', ready)).toBe('not-started');
    expect(sectionStatus('questions', ready)).toBe('not-started');
    expect(addedSectionCount(ready)).toBe(0);
  });

  it('labels a fresh save as just now', () => {
    const now = Date.parse('2026-11-28T09:00:00.000Z');
    expect(draftSavedLabel(new Date(now).toISOString(), now)).toBe('Draft saved, just now');
    expect(draftSavedLabel(new Date(now - 2 * 60000).toISOString(), now)).toBe('Draft saved, 2 minutes ago');
  });

  it('deletes one saved draft and keeps the rest', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    });
    const base = emptyCreateValues();
    upsertEventDraft({
      id: 'keep',
      title: 'Keep me',
      updatedAt: '2026-11-28T09:00:00.000Z',
      values: { ...base, title: 'Keep me' },
    });
    upsertEventDraft({
      id: 'drop',
      title: 'Drop me',
      updatedAt: '2026-11-28T09:05:00.000Z',
      values: { ...base, title: 'Drop me' },
    });
    removeEventDraft('drop');
    const raw = store.get('inviteo_event_drafts') || '[]';
    const titles = (JSON.parse(raw) as { title: string }[]).map((item) => item.title);
    expect(titles).toEqual(['Keep me']);
    vi.unstubAllGlobals();
  });
});
