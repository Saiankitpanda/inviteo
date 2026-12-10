import { adminDb, adminStorage } from '@/lib/firebase/admin';
import { EventModel, GuestRecord, Poll, Announcement, SharedLink, ReminderJob } from '@inviteo/domain';
import { mergeEventUpdate } from '@/lib/server/mergeEventUpdate';
import crypto from 'crypto';
import {
  isLocalStoreEnabled,
  localCreateEvent,
  localDeleteEvent,
  localGetEvent,
  localGetInvitation,
  localListGuests,
  localUpdateEvent,
  localUpsertRsvp,
} from '@/lib/server/localEventStore';
import { isAcceptedRsvp } from '@/lib/rsvpAcceptance';

/** Cold starts on Vercel need more than a couple seconds. */
const FIRESTORE_TIMEOUT_MS = process.env.VERCEL ? 12000 : 2500;

async function withTimeout<T>(promise: Promise<T>, ms = FIRESTORE_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Firestore timeout')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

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
    eventData: any,
    publishNow = false
  ): Promise<any> {
    try {
      const eventRef = adminDb.collection('events').doc();
      const token = this.generateToken();
      const now = new Date().toISOString();

      const newEvent: any = {
        id: eventRef.id,
        ownerId,
        title: eventData.title || 'Untitled Event',
        description: eventData.description || '',
        hostNickname: eventData.hostNickname || '',
        category: eventData.category || 'birthday',
        templateId: eventData.templateId || 'birthday',
        coverPath: eventData.coverPath || `/assets/covers/${eventData.category || 'birthday'}.svg`,
        themeConfig: eventData.themeConfig || null,
        startAt: eventData.startAt || now,
        endAt: eventData.endAt || null,
        timeZone: eventData.timeZone || 'UTC',
        location: {
          name: eventData.location?.name || 'To Be Announced',
          address: eventData.location?.address || '',
          isOnline: Boolean(eventData.location?.isOnline),
          onlineUrl: eventData.location?.onlineUrl || '',
          hideUntilRsvp: Boolean(eventData.location?.hideUntilRsvp),
        },
        musicUrl: eventData.musicUrl || '',
        driveAlbumUrl: eventData.driveAlbumUrl || '',
        costPerPerson: Number(eventData.costPerPerson || 0),
        paymentHandle: eventData.paymentHandle || '',
        performers: eventData.performers || [],
        photos: eventData.photos || [],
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
        emojiDecorations: eventData.emojiDecorations || [],
        stickerId: eventData.stickerId || '',
        accentColor: eventData.accentColor || '',
        dressCode: eventData.dressCode || '',
        foodInfo: eventData.foodInfo || '',
        parkingInfo: eventData.parkingInfo || '',
        accommodationInfo: eventData.accommodationInfo || '',
        mapsUrlOverride: eventData.mapsUrlOverride || '',
        venuePhone: eventData.venuePhone || '',
        venueWebsite: eventData.venueWebsite || '',
        showPlaylist: eventData.showPlaylist !== false,
        showPhotos: eventData.showPhotos !== false,
        questionnaires: eventData.questionnaires || [],
        registryUrl: eventData.registryUrl || '',
        guestEditableFields: eventData.guestEditableFields || {
          music: true,
          food: false,
          photos: true,
        },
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

      await withTimeout(batch.commit());
      return newEvent;
    } catch (err) {
      if (!isLocalStoreEnabled()) throw err;
      console.warn('[EventService] Firestore unavailable — using local store fallback:', (err as Error).message);
      return localCreateEvent(ownerId, eventData, publishNow);
    }
  }

  /**
   * Retrieves an event by ID
   */
  static async getEvent(eventId: string): Promise<any | null> {
    try {
      const snap = await withTimeout(adminDb.collection('events').doc(eventId).get());
      if (snap.exists) return snap.data();
    } catch (err) {
      console.warn('[EventService] getEvent Firestore miss:', (err as Error).message);
      if (isLocalStoreEnabled()) return localGetEvent(eventId);
      throw err;
    }
    if (isLocalStoreEnabled()) return localGetEvent(eventId);
    return null;
  }

  /**
   * Finds an event by public invitation token
   */
  static async getEventByToken(token: string): Promise<any | null> {
    try {
      const inviteSnap = await withTimeout(adminDb.collection('invitations').doc(token).get());
      if (inviteSnap.exists) {
        const { eventId } = inviteSnap.data() as { eventId: string };
        return this.getEvent(eventId);
      }
      // Token doc missing — still try local only when enabled
      if (isLocalStoreEnabled()) {
        return localGetInvitation(token)?.event || null;
      }
      return null;
    } catch (err) {
      console.warn('[EventService] getEventByToken Firestore miss:', (err as Error).message);
      if (isLocalStoreEnabled()) {
        return localGetInvitation(token)?.event || null;
      }
      throw err;
    }
  }

  /**
   * Updates event details
   */
  static async updateEvent(
    eventId: string,
    updates: any
  ): Promise<any> {
    try {
      const eventRef = adminDb.collection('events').doc(eventId);
      const snap = await withTimeout(eventRef.get());
      if (!snap.exists) {
        if (isLocalStoreEnabled()) {
          const local = localGetEvent(eventId);
          if (local) {
            return localUpdateEvent(eventId, {
              ...updates,
              version: (local.version || 1) + 1,
            });
          }
        }
        throw new Error('Event not found');
      }

      const current = snap.data();
      const updated = {
        ...mergeEventUpdate(current, updates),
        version: (current?.version || 1) + 1,
        updatedAt: new Date().toISOString(),
      };

      await withTimeout(eventRef.set(updated, { merge: true }));
      return updated;
    } catch (err) {
      if (isLocalStoreEnabled()) {
        const local = localGetEvent(eventId);
        if (local) {
          console.warn('[EventService] updateEvent Firestore miss — local fallback:', (err as Error).message);
          return localUpdateEvent(eventId, {
            ...updates,
            version: (local.version || 1) + 1,
          });
        }
      }
      throw err;
    }
  }

  /**
   * Publish an event
   */
  static async publishEvent(eventId: string): Promise<any> {
    return this.updateEvent(eventId, {
      status: 'published',
      publishedAt: new Date().toISOString(),
    });
  }

  /**
   * Archive an event
   */
  static async archiveEvent(eventId: string): Promise<any> {
    return this.updateEvent(eventId, {
      status: 'archived',
      archivedAt: new Date().toISOString(),
    });
  }

  /**
   * Permanently deletes an event: the document, every known subcollection
   * (guests, members, reminders, polls, announcements, links, photos, room,
   * crush, privateContacts) and the stored photo objects. Best-effort — a
   * single failing cleanup never blocks the event document removal.
   */
  static async deleteEvent(eventId: string): Promise<{ deleted: boolean }> {
    const eventRef = adminDb.collection('events').doc(eventId);
    const eventSnap = await withTimeout(eventRef.get(), 8000).catch(() => null);
    if (!eventSnap?.exists) return { deleted: false };

    const SUBCOLLECTIONS = [
      'guests',
      'privateContacts',
      'members',
      'reminders',
      'polls',
      'announcements',
      'links',
      'photos',
      'room',
      'crush',
    ];

    // Photos keep Storage objects — remove them alongside the docs.
    try {
      const photosSnap = await withTimeout(eventRef.collection('photos').get(), 8000);
      if (!photosSnap.empty) {
        const bucket = adminStorage.bucket();
        for (const doc of photosSnap.docs) {
          const storagePath = (doc.data() as { storagePath?: string }).storagePath;
          if (storagePath) {
            bucket.file(storagePath).delete().catch(() => {
              // Missing object is fine.
            });
          }
        }
      }
    } catch {
      // Photo storage cleanup is best-effort.
    }

    await Promise.all(
      SUBCOLLECTIONS.map(async (name) => {
        try {
          const snap = await withTimeout(eventRef.collection(name).get(), 8000);
          if (snap.empty) return;
          // Firestore batches hold up to 500 writes — chunk larger collections.
          for (let i = 0; i < snap.docs.length; i += 450) {
            const batch = adminDb.batch();
            snap.docs.slice(i, i + 450).forEach((doc) => batch.delete(doc.ref));
            await batch.commit();
          }
        } catch {
          // Best effort — the event document deletion below still runs.
        }
      })
    );

    await withTimeout(eventRef.delete(), 8000);
    return { deleted: true };
  }

  /**
   * Upsert or Cancel a Guest RSVP transaction-safely
   */
  static async submitRSVP(
    eventId: string,
    rsvpData: {
      guestName: string;
      email?: string | null;
      phoneNumber?: string | null;
      status: 'going' | 'maybe' | 'declined' | 'cancelled';
      plusOnes?: number;
      plusOneNames?: string[];
      notes?: string;
      dietaryPreferences?: string;
      invitationToken: string;
      userId?: string | null;
      upiId?: string;
    }
  ): Promise<any> {
    const eventRef = adminDb.collection('events').doc(eventId);

    try {
    return await adminDb.runTransaction(async (t) => {
      const eventSnap = await t.get(eventRef);
      if (!eventSnap.exists) {
        throw new Error('Event not found');
      }

      const event = eventSnap.data() as any;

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
        const prev = existingGuestSnap.data() as any;
        previousStatus = prev.status;
        if (prev.status === 'going') {
          previousHeadcount = 1 + (prev.plusOnes || 0);
        }
      }

      const safePlusOnes = event.rsvpSettings?.allowPlusOnes
        ? Math.min(rsvpData.plusOnes || 0, event.rsvpSettings?.maxPlusOnesPerGuest || 10)
        : 0;

      const newHeadcount = rsvpData.status === 'going' ? 1 + safePlusOnes : 0;

      // Check capacity constraint if applicable
      if (
        event.rsvpSettings?.capacity &&
        rsvpData.status === 'going' &&
        (event.stats?.totalHeadcount || 0) - previousHeadcount + newHeadcount > event.rsvpSettings.capacity
      ) {
        throw new Error('Event is currently at maximum capacity');
      }

      const guestRecord: any = {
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
        upiId: rsvpData.upiId || '',
        createdAt: existingGuestSnap.exists ? (existingGuestSnap.data() as any).createdAt : now,
        updatedAt: now,
        respondedAt: now,
      };

      t.set(guestDocRef, guestRecord);

      if (rsvpData.userId) {
        const attendRef = adminDb.collection('users').doc(rsvpData.userId).collection('attending').doc(eventId);
        if (isAcceptedRsvp(rsvpData.status)) {
          t.set(attendRef, {
            eventId,
            status: rsvpData.status,
            invitationToken: rsvpData.invitationToken,
            updatedAt: now,
          });
        } else {
          t.delete(attendRef);
        }
      }

      // Recompute stats incrementally
      const stats = { ...(event.stats || { goingCount: 0, maybeCount: 0, declinedCount: 0, pendingCount: 0, totalHeadcount: 0 }) };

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
    } catch (err) {
      if (isLocalStoreEnabled()) {
        const local = localUpsertRsvp(eventId, {
          guestName: rsvpData.guestName,
          email: rsvpData.email,
          phoneNumber: rsvpData.phoneNumber,
          status: rsvpData.status,
          plusOnes: rsvpData.plusOnes,
          plusOneNames: rsvpData.plusOneNames,
          notes: rsvpData.notes,
          dietaryPreferences: rsvpData.dietaryPreferences,
          invitationToken: rsvpData.invitationToken,
          userId: rsvpData.userId,
          upiId: rsvpData.upiId,
        });
        if (local) return local;
      }
      throw err;
    }
  }

  /**
   * Retrieves all guests for an event
   */
  static async getGuests(eventId: string): Promise<any[]> {
    try {
      const snap = await withTimeout(
        adminDb.collection('events').doc(eventId).collection('guests').orderBy('updatedAt', 'desc').get()
      );
      return snap.docs.map((d) => d.data());
    } catch (err) {
      console.warn('[EventService] getGuests Firestore miss:', (err as Error).message);
      if (isLocalStoreEnabled()) return localListGuests(eventId);
      throw err;
    }
  }
}
