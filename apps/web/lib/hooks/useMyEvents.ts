'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { authFetch } from '@/lib/authFetch';

const CACHE_PREFIX = 'inviteo_my_events_v1:';

function cacheKey(uid: string) {
  return `${CACHE_PREFIX}${uid}`;
}

export function readEventsCache(uid: string): any[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(cacheKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeEventsCache(uid: string, events: any[]) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(cacheKey(uid), JSON.stringify(events));
  } catch {
    // ignore quota
  }
}

export function upsertEventInCache(uid: string, event: any) {
  const prev = readEventsCache(uid);
  const next = [event, ...prev.filter((e) => e.id !== event.id)];
  writeEventsCache(uid, next);
  return next;
}

export function removeEventFromCache(uid: string, eventId: string) {
  const next = readEventsCache(uid).filter((event) => event.id !== eventId);
  writeEventsCache(uid, next);
  return next;
}

/**
 * Loads the signed-in user's events with:
 * - wait for auth ready
 * - sessionStorage cache so reload doesn't flash empty
 * - never wipe a good list with an empty/failed refetch
 */
export function useMyEvents() {
  const { user, loading: authLoading } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);
  const eventsRef = useRef<any[]>([]);

  useEffect(() => {
    eventsRef.current = events;
  }, [events]);

  const load = useCallback(async () => {
    if (authLoading) return;

    if (!user?.uid) {
      setEvents([]);
      eventsRef.current = [];
      setLoading(false);
      setError(null);
      return;
    }

    const uid = user.uid;
    const cached = readEventsCache(uid);
    if (cached.length > 0) {
      setEvents(cached);
      eventsRef.current = cached;
      setLoading(false);
    } else if (eventsRef.current.length === 0) {
      setLoading(true);
    }

    const id = ++requestId.current;
    setError(null);

    try {
      const res = await authFetch(`/api/events?userId=${encodeURIComponent(uid)}`);
      const data = await res.json();
      if (id !== requestId.current) return;

      if (!res.ok || !data.success) {
        setError(data.error || 'Could not refresh events');
        return;
      }

      const next = Array.isArray(data.events) ? data.events : [];
      const hadList = eventsRef.current.length > 0 || cached.length > 0;

      // Transient Firestore miss: keep what the user already sees
      if (next.length === 0 && hadList && data.partial) {
        setError(data.warning || 'Still syncing events…');
        return;
      }

      setEvents(next);
      eventsRef.current = next;
      writeEventsCache(uid, next);
      setError(null);
    } catch (err: any) {
      if (id !== requestId.current) return;
      setError(err?.message || 'Could not load events');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [authLoading, user?.uid]);

  useEffect(() => {
    load();
  }, [load]);

  return { events, loading: authLoading || loading, error, reload: load, user };
}
