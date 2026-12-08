import { describe, it, expect } from 'vitest';
import { isAcceptedRsvp } from '@/lib/rsvpAcceptance';

describe('accepted RSVP', () => {
  it('keeps going and maybe, and drops a decline', () => {
    expect(isAcceptedRsvp('going')).toBe(true);
    expect(isAcceptedRsvp('maybe')).toBe(true);
    expect(isAcceptedRsvp('declined')).toBe(false);
    expect(isAcceptedRsvp('cancelled')).toBe(false);
  });
});
