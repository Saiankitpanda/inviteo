import { describe, it, expect } from 'vitest';
import { createEventSchema, submitRSVPSchema, createPollSchema, scheduleReminderSchema } from '@inviteo/domain';
import { normalizeExternalUrl, isValidDriveUrl, getSpotifyEmbedUrl, buildGoogleMapsSearchUrl } from '../lib/url';

describe('Domain Validation Schemas', () => {
  it('validates a valid event creation payload', () => {
    const validEvent = {
      title: 'Summer Rooftop Gala',
      description: 'Join us for drinks and sunset views.',
      category: 'dinner',
      templateId: 'dinner',
      coverPath: '/assets/covers/dinner.svg',
      startAt: new Date(Date.now() + 86400000).toISOString(),
      timeZone: 'America/New_York',
      location: {
        name: 'The Glass House',
        address: '100 Skyline Way',
        isOnline: false,
      },
      visibility: 'unlisted',
      rsvpSettings: {
        allowPlusOnes: true,
        maxPlusOnesPerGuest: 2,
        capacity: 100,
      },
    };

    const parsed = createEventSchema.safeParse(validEvent);
    expect(parsed.success).toBe(true);
  });

  it('rejects an empty title or invalid date', () => {
    const invalidEvent = {
      title: '',
      startAt: 'not-a-date',
      location: { name: 'Somewhere' },
    };

    const parsed = createEventSchema.safeParse(invalidEvent);
    expect(parsed.success).toBe(false);
  });

  it('validates RSVP submissions with plus-ones', () => {
    const rsvp = {
      guestName: 'Dev Sharma',
      email: 'dev@example.com',
      status: 'going',
      plusOnes: 1,
      dietaryPreferences: 'Vegetarian',
    };

    const parsed = submitRSVPSchema.safeParse(rsvp);
    expect(parsed.success).toBe(true);
  });

  it('validates interactive poll creation', () => {
    const poll = {
      question: 'Which music genre should the DJ play?',
      options: ['Jazz & Soul', 'Deep House', 'Indie Rock'],
      allowMultiple: false,
    };

    const parsed = createPollSchema.safeParse(poll);
    expect(parsed.success).toBe(true);
  });

  it('validates scheduled reminder payload', () => {
    const reminder = {
      scheduledAt: new Date(Date.now() + 3600000).toISOString(),
      audience: 'going',
      subject: 'Reminder: Tomorrow is the day!',
      message: 'Please arrive 15 minutes before showtime.',
      channel: 'email',
    };

    const parsed = scheduleReminderSchema.safeParse(reminder);
    expect(parsed.success).toBe(true);
  });
});

describe('URL, Drive, Spotify & Maps Helpers', () => {
  it('normalizes missing https protocols and rejects unsafe schemes', () => {
    expect(normalizeExternalUrl('drive.google.com/drive/folders/abc')).toBe('https://drive.google.com/drive/folders/abc');
    expect(normalizeExternalUrl('https://open.spotify.com/playlist/123')).toBe('https://open.spotify.com/playlist/123');
    expect(normalizeExternalUrl('javascript:alert(1)')).toBe('');
  });

  it('validates Google Drive URLs accurately', () => {
    expect(isValidDriveUrl('https://drive.google.com/drive/folders/1a2b3c?usp=sharing')).toBe(true);
    expect(isValidDriveUrl('drive.google.com/drive/my-drive')).toBe(true);
    expect(isValidDriveUrl('https://example.com/folder')).toBe(false);
  });

  it('parses Spotify track/playlist/album URLs into embed URLs', () => {
    expect(getSpotifyEmbedUrl('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=xyz')).toBe(
      'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0'
    );
    expect(getSpotifyEmbedUrl('open.spotify.com/intl-en/track/4cOdK2wGLETKBW3PvgPWqT')).toBe(
      'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator&theme=0'
    );
    expect(getSpotifyEmbedUrl('https://youtube.com/watch?v=123')).toBeNull();
  });

  it('builds Google Maps search URLs properly', () => {
    expect(buildGoogleMapsSearchUrl('Skyline Lounge, Indiranagar')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Skyline%20Lounge%2C%20Indiranagar'
    );
  });
});
