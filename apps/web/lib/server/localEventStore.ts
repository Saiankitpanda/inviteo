import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import os from 'os';
import { mergeEventUpdate } from '@/lib/server/mergeEventUpdate';

type StoreShape = {
  events: Record<string, any>;
  invitations: Record<string, { token: string; eventId: string; createdAt: string }>;
  guests: Record<string, any[]>;
};

const g = globalThis as unknown as { __inviteoLocalStore?: StoreShape };

function emptyStore(): StoreShape {
  return { events: {}, invitations: {}, guests: {} };
}

function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.FUNCTION_TARGET ||
      process.cwd() === '/var/task'
  );
}

/** Disk persistence is for local/dev only — never on Vercel/Lambda. */
function resolveStoreFile(): string | null {
  if (isServerlessRuntime()) return null;
  const candidates = [
    path.join(process.cwd(), '.inviteo-local', 'events.json'),
    path.join(os.tmpdir(), 'inviteo-local', 'events.json'),
  ];
  for (const file of candidates) {
    try {
      const dir = path.dirname(file);
      fs.mkdirSync(dir, { recursive: true });
      // Prove the directory is writable before selecting it.
      const probe = path.join(dir, '.write-probe');
      fs.writeFileSync(probe, 'ok');
      fs.unlinkSync(probe);
      return file;
    } catch {
      // try next
    }
  }
  return null;
}

const STORE_FILE = resolveStoreFile();

function memoryStore(): StoreShape {
  if (!g.__inviteoLocalStore) g.__inviteoLocalStore = emptyStore();
  return g.__inviteoLocalStore;
}

function readStore(): StoreShape {
  if (!STORE_FILE) return memoryStore();
  try {
    if (!fs.existsSync(STORE_FILE)) return memoryStore();
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const next = {
      events: parsed.events || {},
      invitations: parsed.invitations || {},
      guests: parsed.guests || {},
    };
    g.__inviteoLocalStore = next;
    return next;
  } catch {
    return memoryStore();
  }
}

function writeStore(store: StoreShape) {
  g.__inviteoLocalStore = store;
  if (!STORE_FILE) return; // memory-only on serverless
  try {
    fs.mkdirSync(path.dirname(STORE_FILE), { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    // Never crash request handlers (e.g. read-only FS). Keep memory copy.
    console.warn('[localEventStore] disk write skipped:', (err as Error).message);
  }
}

/**
 * Local file/memory fallback is for emulator / offline local only.
 * On Vercel it must stay off — invitations need durable Firestore.
 */
export function isLocalStoreEnabled(): boolean {
  if (process.env.INVITEO_LOCAL_STORE === 'true') return true;
  if (isServerlessRuntime()) return false;
  return (
    process.env.FIREBASE_USE_EMULATOR === 'true' ||
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true'
  );
}

export function localCreateEvent(ownerId: string, eventData: any, publishNow = false) {
  const store = readStore();
  const id = crypto.randomBytes(8).toString('hex');
  const token = crypto.randomBytes(16).toString('hex');
  const now = new Date().toISOString();

  const event = {
    id,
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
    costPerPerson: Number(eventData.costPerPerson || 0),
    paymentHandle: eventData.paymentHandle || '',
    performers: eventData.performers || [],
    visibility: eventData.visibility || 'unlisted',
    status: publishNow ? 'published' : 'draft',
    rsvpSettings: {
      allowPlusOnes: eventData.rsvpSettings?.allowPlusOnes ?? true,
      maxPlusOnesPerGuest: eventData.rsvpSettings?.maxPlusOnesPerGuest ?? 1,
      capacity: eventData.rsvpSettings?.capacity ?? null,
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
    driveAlbumUrl: eventData.driveAlbumUrl || '',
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
    _localStore: true,
  };

  store.events[id] = event;
  store.invitations[token] = { token, eventId: id, createdAt: now };
  writeStore(store);
  return event;
}

export function localGetEvent(eventId: string) {
  return readStore().events[eventId] || null;
}

export function localGetInvitation(token: string) {
  const store = readStore();
  const invite = store.invitations[token];
  if (!invite) return null;
  const event = store.events[invite.eventId];
  if (!event) return null;
  return { invite, event };
}

export function localListEvents(ownerId: string) {
  return Object.values(readStore().events).filter((e) => e.ownerId === ownerId);
}

export function localUpdateEvent(eventId: string, patch: Record<string, unknown>) {
  const store = readStore();
  const existing = store.events[eventId];
  if (!existing) return null;
  const next = { ...mergeEventUpdate(existing, patch), updatedAt: new Date().toISOString() };
  store.events[eventId] = next;
  writeStore(store);
  return next;
}

export function localListGuests(eventId: string) {
  const store = readStore();
  return [...(store.guests[eventId] || [])].sort((a, b) =>
    String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
  );
}

export function localAddGuest(eventId: string, guestInput: {
  displayName: string;
  email?: string;
  phoneNumber?: string;
  notes?: string;
}) {
  const store = readStore();
  if (!store.events[eventId]) return null;
  const email = String(guestInput.email || '').trim();
  const displayName = String(guestInput.displayName || '').trim();
  const id = email
    ? `guest_${email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
    : `guest_${displayName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${crypto.randomBytes(2).toString('hex')}`;
  const existing = (store.guests[eventId] || []).find((g) => g.id === id);
  if (existing) return existing;

  const now = new Date().toISOString();
  const guest = {
    id,
    eventId,
    userId: null,
    displayName,
    email: email || null,
    phoneNumber: String(guestInput.phoneNumber || '').trim() || null,
    status: 'pending',
    plusOnes: 0,
    plusOneNames: [],
    notes: String(guestInput.notes || '').trim(),
    invitationToken: '',
    dietaryPreferences: '',
    avatarEmoji: '💌',
    upiId: '',
    paid: false,
    createdAt: now,
    updatedAt: now,
    respondedAt: null,
  };
  store.guests[eventId] = [guest, ...(store.guests[eventId] || [])];
  writeStore(store);
  return guest;
}

export function localUpdateGuest(eventId: string, guestId: string, patch: Record<string, unknown>) {
  const store = readStore();
  const list = store.guests[eventId] || [];
  const idx = list.findIndex((g) => g.id === guestId);
  if (idx < 0) return null;
  const next = { ...list[idx], ...patch, updatedAt: new Date().toISOString() };
  list[idx] = next;
  store.guests[eventId] = list;
  writeStore(store);
  return next;
}

export function localRemoveGuest(eventId: string, guestId: string) {
  const store = readStore();
  const before = store.guests[eventId] || [];
  store.guests[eventId] = before.filter((g) => g.id !== guestId);
  writeStore(store);
  return before.length !== store.guests[eventId].length;
}
