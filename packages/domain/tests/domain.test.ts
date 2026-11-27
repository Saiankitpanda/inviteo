import { describe, expect, it } from 'vitest';
import { computeRsvpCounts, createEventDraftInputSchema, getTemplate } from '../src';

describe('domain', () => {
  it('validates end after start', () => {
    const result = createEventDraftInputSchema.safeParse({
      title: 'Test',
      description: '',
      templateId: 'birthday',
      coverPath: '/assets/covers/birthday.svg',
      startAt: '2026-12-01T10:00:00.000Z',
      endAt: '2026-12-01T09:00:00.000Z',
      timeZone: 'Asia/Kolkata',
      venueName: '',
      venueAddress: '',
      visibility: 'unlisted',
      hideAddressUntilRsvp: false,
      allowPlusOnes: true,
      maxPlusOnes: 2,
    });
    expect(result.success).toBe(false);
  });

  it('computes RSVP counts and headcount', () => {
    const counts = computeRsvpCounts([
      { id: '1', eventId: 'e', displayName: 'A', status: 'going', plusOnes: 2, plusOneNames: ['Guest One', 'Guest Two'], updatedAt: '' },
      { id: '2', eventId: 'e', displayName: 'B', status: 'maybe', plusOnes: 0, plusOneNames: [], updatedAt: '' },
      { id: '3', eventId: 'e', displayName: 'C', status: 'declined', plusOnes: 0, plusOneNames: [], updatedAt: '' },
    ]);
    expect(counts.going).toBe(1);
    expect(counts.headcount).toBe(3);
    expect(counts.total).toBe(3);
  });

  it('resolves templates', () => {
    expect(getTemplate('wedding').coverPath).toContain('wedding.svg');
  });
});
