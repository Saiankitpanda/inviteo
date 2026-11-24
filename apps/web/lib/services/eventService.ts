import { adminDb } from '@/lib/firebase/admin';
import { EventModel, GuestRecord, Poll, Announcement, SharedLink, ReminderJob } from '@inviteo/domain';
import crypto from 'crypto';

export class EventService {
  /**
   * Generates an unguessable invitation token
   */
  static generateToken(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Creates a new event draft or published event
   */
  static async createEvent(
    ownerId: string,
    eventData: Partial<EventModel>,
    publishNow = false
  ): Promise<EventModel> {
    const eventRef = adminDb.collection('events').doc();
    const token = this.generateToken();
    const now = new Date().toISOString();

    const newEvent: EventModel = {
      id: eventRef.id,
      ownerId,
      title: eventData.title || 'Untitled Event',
      description: eventData.description || '',
      category: eventData.category || 'birthday',
      templateId: eventData.templateId || 'birthday',
      coverPath: eventData.coverPath || `/assets/covers/${eventData.category || 'birthday'}.svg`,
      startAt: eventData.startAt || now,
      endAt: eventData.endAt || null,
      timeZone: eventData.timeZone || 'UTC',
      location: {
        name: eventData.location?.name || 'To Be Announced',
        address: eventData.location?.address || '',
        isOnline: eventData.location?.isOnline || false,
        onlineUrl: eventData.location?.onlineUrl || '',
        hideUntilRsvp: eventData.location?.hideUntilRsvp || false,
      },
      visibility: eventData.visibility || 'unlisted',
      status: publishNow ? 'published' : 'draft',
      rsvpSettings: {
        allowPlusOnes: eventData.rsvpSettings?.allowPlusOnes ?? true,
        maxPlusOnesPerGuest: eventData.rsvpSettings?.maxPlusOnesPerGuest ?? 1,
        capacity: eventData.rsvpSettings?.capacity ?? null,
        rsvpDeadline: eventData.rsvpSettings?.rsvpDeadline ?? null,
        requireApproval: eventData.rsvpSettings?.requireApproval ?? false,
      },
      invitationToken: token,
      stats: {
        views: 0,
        goingCount: 0,
        maybeCount: 0,
        declinedCount: 0,
        pendingCount: 0,
        totalHeadcount: 0,
      },
      version: 1,
      createdAt: now,
      updatedAt: now,
      publishedAt: publishNow ? now : null,
      archivedAt: null,
      // Invite personalization (owner-directed scope: emojis, stickers, free color, Drive album, section toggles)
      emojiDecorations: Array.isArray((eventData as any).emojiDecorations)
        ? (eventData as any).emojiDecorations.slice(0, 6)
        : [],
      stickerId: (eventData as any).stickerId || '',
      accentColor: (eventData as any).accentColor || '',
      driveAlbumUrl: (eventData as any).driveAlbumUrl || '',
      showPlaylist: (eventData as any).showPlaylist !== false,
      showPhotos: (eventData as any).showPhotos !== false,
      // Venue extras (Google autofill)
      mapsUrlOverride: (eventData as any).mapsUrlOverride || '',
      venuePhone: (eventData as any).venuePhone || '',
      venueWebsite: (eventData as any).venueWebsite || '',
    };

    const batch = adminDb.batch();
    batch.set(eventRef, newEvent);

    // Save invitation mapping
    const tokenRef = adminDb.collection('invitations').doc(token);
    batch.set(tokenRef, {
      token,
      eventId: eventRef.id,
      createdAt: now,
    });

    // Add owner as primary member
    const memberRef = eventRef.collection('members').doc(ownerId);
    batch.set(memberRef, {
      id: ownerId,
      eventId: eventRef.id,
      userId: ownerId,
      role: 'owner',
      permissions: {
        canEditDetails: true,
        canManageGuests: true,
        canPostAnnouncements: true,
        canModerateContent: true,
      },
      addedAt: now,
    });

    await batch.commit();
    return newEvent;
  }

  /**
   * Retrieves an event by ID
   */
  static async getEvent(eventId: string): Promise<EventModel | null> {
    const snap = await adminDb.collection('events').doc(eventId).get();
    if (!snap.exists) return null;
    return snap.data() as EventModel;
  }

  /**
   * Finds an event by public invitation token
   */
  static async getEventByToken(token: string): Promise<EventModel | null> {
    const inviteSnap = await adminDb.collection('invitations').doc(token).get();
    if (!inviteSnap.exists) return null;
    const { eventId } = inviteSnap.data() as { eventId: string };
    return this.getEvent(eventId);
  }

  /**
   * Updates event details
   */
  static async updateEvent(
    eventId: string,
    updates: Partial<EventModel>
  ): Promise<EventModel> {
    const eventRef = adminDb.collection('events').doc(eventId);
    const snap = await eventRef.get();
    if (!snap.exists) {
      throw new Error('Event not found');
    }

    const current = snap.data() as EventModel;
    const updated: EventModel = {
      ...current,
      ...updates,
      version: (current.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };

    await eventRef.set(updated, { merge: true });
    return updated;
  }

  /**
   * Publish an event
   */
  static async publishEvent(eventId: string): Promise<EventModel> {
    return this.updateEvent(eventId, {
      status: 'published',
      publishedAt: new Date().toISOString(),
    });
  }

  /**
   * Archive an event
   */
  static async archiveEvent(eventId: string): Promise<EventModel> {
    return this.updateEvent(eventId, {
      status: 'archived',
      archivedAt: new Date().toISOString(),
    });
  }

  /**
   * Upsert a Guest RSVP transaction-safely
   */
  static async submitRSVP(
    eventId: string,
    rsvpData: {
      guestName: string;
      email?: string | null;
      phoneNumber?: string | null;
      status: 'going' | 'maybe' | 'declined';
      plusOnes?: number;
      plusOneNames?: string[];
      notes?: string;
      dietaryPreferences?: string;
      avatarEmoji?: string;
      invitationToken: string;
      userId?: string | null;
    }
  ): Promise<GuestRecord> {
    const eventRef = adminDb.collection('events').doc(eventId);

    return await adminDb.runTransaction(async (t) => {
      const eventSnap = await t.get(eventRef);
      if (!eventSnap.exists) {
        throw new Error('Event not found');
      }

      const event = eventSnap.data() as EventModel;

      // Identify guest document by email/phone or existing user ID or name
      const guestsRef = eventRef.collection('guests');
      let guestDocRef: FirebaseFirestore.DocumentReference;

      if (rsvpData.userId) {
        guestDocRef = guestsRef.doc(rsvpData.userId);
      } else if (rsvpData.email) {
        const cleanEmail = rsvpData.email.toLowerCase().replace(/[^a-z0-9]/g, '_');
        guestDocRef = guestsRef.doc(`guest_${cleanEmail}`);
      } else {
        const cleanName = rsvpData.guestName.toLowerCase().replace(/[^a-z0-9]/g, '_');
        guestDocRef = guestsRef.doc(`guest_${cleanName}`);
      }

      const existingGuestSnap = await t.get(guestDocRef);
      const now = new Date().toISOString();

      let previousStatus: string | null = null;
      let previousHeadcount = 0;

      if (existingGuestSnap.exists) {
        const prev = existingGuestSnap.data() as GuestRecord;
        previousStatus = prev.status;
        previousHeadcount = 1 + (prev.plusOnes || 0);
      }

      const safePlusOnes = event.rsvpSettings.allowPlusOnes
        ? Math.min(rsvpData.plusOnes || 0, event.rsvpSettings.maxPlusOnesPerGuest || 10)
        : 0;

      const newHeadcount = rsvpData.status === 'going' ? 1 + safePlusOnes : 0;

      // Check capacity constraint if applicable
      if (
        event.rsvpSettings.capacity &&
        rsvpData.status === 'going' &&
        event.stats.totalHeadcount - previousHeadcount + newHeadcount > event.rsvpSettings.capacity
      ) {
        throw new Error('Event is currently at maximum capacity');
      }

      const guestRecord: GuestRecord = {
        id: guestDocRef.id,
        eventId,
        userId: rsvpData.userId || null,
        displayName: rsvpData.guestName,
        email: rsvpData.email || null,
        phoneNumber: rsvpData.phoneNumber || null,
        status: rsvpData.status,
        plusOnes: safePlusOnes,
        plusOneNames: rsvpData.plusOneNames || [],
        notes: rsvpData.notes || '',
        invitationToken: rsvpData.invitationToken,
        dietaryPreferences: rsvpData.dietaryPreferences || '',
        avatarEmoji: rsvpData.avatarEmoji || '',
        createdAt: existingGuestSnap.exists ? (existingGuestSnap.data() as any).createdAt : now,
        updatedAt: now,
        respondedAt: now,
      };

      t.set(guestDocRef, guestRecord);

      // Recompute stats incrementally
      const stats = { ...event.stats };

      if (previousStatus === 'going') stats.goingCount = Math.max(0, stats.goingCount - 1);
      if (previousStatus === 'maybe') stats.maybeCount = Math.max(0, stats.maybeCount - 1);
      if (previousStatus === 'declined') stats.declinedCount = Math.max(0, stats.declinedCount - 1);

      if (rsvpData.status === 'going') stats.goingCount += 1;
      if (rsvpData.status === 'maybe') stats.maybeCount += 1;
      if (rsvpData.status === 'declined') stats.declinedCount += 1;

      stats.totalHeadcount = Math.max(0, stats.totalHeadcount - previousHeadcount + newHeadcount);

      t.update(eventRef, {
        stats,
        updatedAt: now,
      });

      return guestRecord;
    });
  }

  /**
   * Retrieves all guests for an event
   */
  static async getGuests(eventId: string): Promise<GuestRecord[]> {
    const snap = await adminDb
      .collection('events')
      .doc(eventId)
      .collection('guests')
      .orderBy('updatedAt', 'desc')
      .get();

    return snap.docs.map((d) => d.data() as GuestRecord);
  }
}
