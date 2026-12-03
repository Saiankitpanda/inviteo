import { describe, expect, it } from 'vitest';
import { updateEventSchema } from '@inviteo/domain';
import { mergeEventUpdate } from '../lib/server/mergeEventUpdate';
import { isEmojiToken, onlyEmojiTokens, splitEmojiTokens } from '../lib/emojiToken';
import { readableInk } from '../lib/contrast';

describe('updateEventSchema', () => {
  it('does not inject defaults for fields the edit did not send', () => {
    const parsed = updateEventSchema.parse({ startAt: '2026-12-20T12:30:00.000Z', timeZone: 'Asia/Kolkata' });
    expect(parsed).toEqual({ startAt: '2026-12-20T12:30:00.000Z', timeZone: 'Asia/Kolkata' });
    for (const key of ['category', 'templateId', 'coverPath', 'visibility', 'rsvpSettings', 'description']) {
      expect(parsed).not.toHaveProperty(key);
    }
  });

  it('still validates what is sent', () => {
    expect(() => updateEventSchema.parse({ title: '' })).toThrow();
    expect(() => updateEventSchema.parse({ location: { name: '' } })).toThrow();
  });
});

describe('mergeEventUpdate', () => {
  it('keeps stored timeZone, theme and nested settings a partial update omits', () => {
    const current = {
      timeZone: 'Asia/Kolkata',
      templateId: 'wedding',
      location: { name: 'Hall', address: 'MG Road', hideUntilRsvp: true },
      rsvpSettings: { allowPlusOnes: false, capacity: 40 },
    };
    const merged = mergeEventUpdate(current, {
      startAt: '2026-12-20T12:30:00.000Z',
      location: { name: 'Hall 2' },
      rsvpSettings: { requireApproval: true },
    });
    expect(merged.timeZone).toBe('Asia/Kolkata');
    expect(merged.templateId).toBe('wedding');
    expect(merged.location).toEqual({ name: 'Hall 2', address: 'MG Road', hideUntilRsvp: true });
    expect(merged.rsvpSettings).toEqual({ allowPlusOnes: false, capacity: 40, requireApproval: true });
    expect(merged.startAt).toBe('2026-12-20T12:30:00.000Z');
  });
});

describe('emoji tokens', () => {
  it('accepts emoji and rejects plain text', () => {
    expect(isEmojiToken('🎧')).toBe(true);
    expect(isEmojiToken('🇮🇳')).toBe(true);
    expect(isEmojiToken('👨‍👩‍👧')).toBe(true);
    expect(isEmojiToken('abc')).toBe(false);
    expect(isEmojiToken('a🎧')).toBe(false);
    expect(isEmojiToken('123')).toBe(false);
    expect(isEmojiToken('')).toBe(false);
  });

  it('filters and caps a list', () => {
    expect(onlyEmojiTokens(['🎉', 'abc', '🥂'], 6)).toEqual(['🎉', '🥂']);
    expect(onlyEmojiTokens(['🎉', '🥂', '🎂'], 2)).toEqual(['🎉', '🥂']);
    expect(onlyEmojiTokens('nope')).toEqual([]);
  });
});

describe('emoji input splitting', () => {
  it('splits pasted emoji and rejects any text', () => {
    expect(splitEmojiTokens('🎉🎊 🥂')).toEqual(['🎉', '🎊', '🥂']);
    expect(splitEmojiTokens('👍🏽')).toEqual(['👍🏽']);
    expect(splitEmojiTokens('1️⃣')).toEqual(['1️⃣']);
    expect(splitEmojiTokens('🎉abc')).toBeNull();
    expect(splitEmojiTokens('abc')).toBeNull();
    expect(splitEmojiTokens('<script>')).toBeNull();
    expect(splitEmojiTokens('   ')).toBeNull();
    expect(isEmojiToken('🎉🎊')).toBe(false);
  });
});

describe('readableInk', () => {
  it('picks dark ink on bright pills and white ink on dark ones', () => {
    expect(readableInk('#d7ff00')).toBe('#151515');
    expect(readableInk('#ff764a')).toBe('#151515');
    expect(readableInk('#8cffcb')).toBe('#151515');
    expect(readableInk('#151515')).toBe('#ffffff');
    expect(readableInk('not-a-colour')).toBe('#151515');
  });
});
