process.env.VERCEL = '1';

const { localCreateEvent, localUpsertRsvp, localEventsForGuest, localGuestForUser } = await import(
  '@/lib/server/localEventStore'
);

describe('guest RSVP listing', () => {
  it('lists going and maybe RSVPs for the guest and drops a decline', () => {
    const event = localCreateEvent(
      'host-other',
      {
        title: 'RSVP check',
        startAt: '2026-12-20T18:00:00.000Z',
        location: { name: 'Studio', address: '12 Lime Lane', hideUntilRsvp: true },
      },
      true,
    );

    expect(localGuestForUser(event.id, 'guest-1', 'guest@example.com')).toBeNull();

    const going = localUpsertRsvp(event.id, {
      guestName: 'Maya',
      email: 'guest@example.com',
      status: 'going',
      userId: 'guest-1',
      invitationToken: event.invitationToken,
    });
    expect(going?.status).toBe('going');
    expect(going?.userId).toBe('guest-1');

    const listed = localEventsForGuest('guest-1', 'guest@example.com');
    expect(listed.some((item) => item.id === event.id && item.myRole === 'guest' && item.myRsvp === 'going')).toBe(
      true,
    );

    localUpsertRsvp(event.id, {
      guestName: 'Maya',
      email: 'guest@example.com',
      status: 'maybe',
      userId: 'guest-1',
    });
    expect(localEventsForGuest('guest-1', null).some((item) => item.id === event.id && item.myRsvp === 'maybe')).toBe(
      true,
    );

    localUpsertRsvp(event.id, {
      guestName: 'Maya',
      email: 'guest@example.com',
      status: 'declined',
      userId: 'guest-1',
    });
    expect(localEventsForGuest('guest-1', 'guest@example.com').some((item) => item.id === event.id)).toBe(false);
  });
});
