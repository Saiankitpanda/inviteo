'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CreateEventDraftInput, EventDraft, GuestRecord, RsvpStatus } from '@inviteo/domain';
import { createId, makeToken } from '@/lib/utils';

type EventsState = {
  drafts: EventDraft[];
  guests: Record<string, GuestRecord[]>;
  myResponses: Record<string, { status: RsvpStatus; plusOnes: number; name: string }>;
  createDraft: (ownerUid: string, input: CreateEventDraftInput) => EventDraft;
  updateDraft: (id: string, patch: Partial<CreateEventDraftInput>) => void;
  publishDraft: (id: string) => EventDraft | undefined;
  getEvent: (id: string) => EventDraft | undefined;
  getEventByToken: (token: string) => EventDraft | undefined;
  submitRsvp: (token: string, name: string, status: Exclude<RsvpStatus, 'pending'>, plusOnes: number) => void;
};

export const useEventsStore = create<EventsState>()(
  persist(
    (set, get) => ({
      drafts: [],
      guests: {},
      myResponses: {},
      createDraft: (ownerUid, input) => {
        const now = new Date().toISOString();
        const draft: EventDraft = {
          ...input,
          id: createId('evt'),
          ownerUid,
          status: 'draft',
          createdAt: now,
          updatedAt: now,
          version: 1,
        };
        set((s) => ({ drafts: [draft, ...s.drafts] }));
        return draft;
      },
      updateDraft: (id, patch) => {
        set((s) => ({
          drafts: s.drafts.map((d) =>
            d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString(), version: d.version + 1 } : d,
          ),
        }));
      },
      publishDraft: (id) => {
        let published: EventDraft | undefined;
        set((s) => ({
          drafts: s.drafts.map((d) => {
            if (d.id !== id) return d;
            published = {
              ...d,
              status: 'published',
              publishedToken: d.publishedToken || makeToken(),
              updatedAt: new Date().toISOString(),
              version: d.version + 1,
            };
            return published;
          }),
        }));
        return published;
      },
      getEvent: (id) => get().drafts.find((d) => d.id === id),
      getEventByToken: (token) => get().drafts.find((d) => d.publishedToken === token),
      submitRsvp: (token, name, status, plusOnes) => {
        const event = get().drafts.find((d) => d.publishedToken === token);
        if (!event) return;
        const responseKey = `${token}:${name.trim().toLowerCase()}`;
        set((s) => {
          const existing = s.guests[event.id] ?? [];
          const idx = existing.findIndex((g) => g.displayName.toLowerCase() === name.trim().toLowerCase());
          const record: GuestRecord = {
            id: idx >= 0 ? existing[idx]!.id : createId('guest'),
            eventId: event.id,
            displayName: name.trim(),
            status,
            plusOnes,
            updatedAt: new Date().toISOString(),
          };
          const nextGuests = idx >= 0 ? existing.map((g, i) => (i === idx ? record : g)) : [...existing, record];
          return {
            guests: { ...s.guests, [event.id]: nextGuests },
            myResponses: { ...s.myResponses, [responseKey]: { status, plusOnes, name: name.trim() } },
          };
        });
      },
    }),
    { name: 'inviteo-events' },
  ),
);
