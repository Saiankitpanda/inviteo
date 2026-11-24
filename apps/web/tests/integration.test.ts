import { describe, it, expect } from 'vitest';
import { EventService } from '@/lib/services/eventService';

describe('Integration: EventService with Firebase Emulator', () => {
  let createdEventId: string;
  let invitationToken: string;

  it('creates an event in the Firestore emulator', async () => {
    const event = await EventService.createEvent(
      'test-host-user-1',
      {
        title: 'Full-Stack Automated Test Gala',
        description: 'Verifying end-to-end Firebase emulator integration.',
        category: 'birthday',
        templateId: 'birthday',
        coverPath: '/assets/covers/birthday.svg',
        startAt: new Date(Date.now() + 86400000 * 3).toISOString(),
        location: {
          name: 'The Grand Ballroom',
          address: '42 Celebration Way',
          hideUntilRsvp: true,
        },
        rsvpSettings: {
          allowPlusOnes: true,
          maxPlusOnesPerGuest: 2,
          capacity: 50,
          requireApproval: false,
        },
      },
      true // publish now
    );

    expect(event).toBeDefined();
    expect(event.id).toBeDefined();
    expect(event.status).toBe('published');
    expect(event.invitationToken).toBeDefined();

    createdEventId = event.id;
    invitationToken = event.invitationToken;
  });

  it('reads back the created event by ID and by invitation token', async () => {
    expect(createdEventId).toBeDefined();
    const byId = await EventService.getEvent(createdEventId);
    expect(byId).not.toBeNull();
    expect(byId?.title).toBe('Full-Stack Automated Test Gala');

    const byToken = await EventService.getEventByToken(invitationToken);
    expect(byToken).not.toBeNull();
    expect(byToken?.id).toBe(createdEventId);
  });

  it('processes a transactional guest RSVP and updates event attendee counts', async () => {
    expect(createdEventId).toBeDefined();
    const guest = await EventService.submitRSVP(createdEventId, {
      guestName: 'Priya Patel',
      email: 'priya@example.com',
      status: 'going',
      plusOnes: 1,
      invitationToken,
      notes: 'Looking forward to the celebration!',
    });

    expect(guest).toBeDefined();
    expect(guest.status).toBe('going');
    expect(guest.plusOnes).toBe(1);

    // Verify event counters updated in Firestore
    const refreshed = await EventService.getEvent(createdEventId);
    expect(refreshed?.stats.goingCount).toBe(1);
    expect(refreshed?.stats.totalHeadcount).toBe(2); // 1 guest + 1 plus-one
  });

  it('supports idempotent RSVP updates for the same guest', async () => {
    expect(createdEventId).toBeDefined();
    // Guest updates response to 'maybe'
    const updatedGuest = await EventService.submitRSVP(createdEventId, {
      guestName: 'Priya Patel',
      email: 'priya@example.com',
      status: 'maybe',
      plusOnes: 0,
      invitationToken,
    });

    expect(updatedGuest.status).toBe('maybe');

    const refreshed = await EventService.getEvent(createdEventId);
    expect(refreshed?.stats.goingCount).toBe(0);
    expect(refreshed?.stats.maybeCount).toBe(1);
    expect(refreshed?.stats.totalHeadcount).toBe(0);
  });

  it('lists registered guests accurately', async () => {
    expect(createdEventId).toBeDefined();
    const guestList = await EventService.getGuests(createdEventId);
    expect(guestList.length).toBeGreaterThanOrEqual(1);
    expect(guestList[0].displayName).toBe('Priya Patel');
  });
});
