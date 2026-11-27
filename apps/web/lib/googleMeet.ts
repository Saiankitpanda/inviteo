/**
 * Creates a Google Meet link by inserting a Calendar event with conferenceData.
 * Uses the user's Google OAuth access token (calendar.events scope) from Firebase Auth.
 */

import {
  GoogleAuthProvider,
  signInWithPopup,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

export const CALENDAR_EVENTS_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const CALENDAR_API = 'https://www.googleapis.com/calendar/v3';

export function isValidMeetUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const u = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
    return u.hostname === 'meet.google.com' || u.hostname.endsWith('.meet.google.com');
  } catch {
    return false;
  }
}

export function buildGoogleAuthProviderForMeet(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope(CALENDAR_EVENTS_SCOPE);
  provider.addScope('email');
  provider.addScope('profile');
  provider.setCustomParameters({ prompt: 'select_account', include_granted_scopes: 'true' });
  return provider;
}

function accessTokenFromCredential(result: UserCredential): string | null {
  return GoogleAuthProvider.credentialFromResult(result)?.accessToken || null;
}

function toRfc3339(d: Date): string {
  return d.toISOString();
}

function resolveWindow(startAt?: string | Date | null, endAt?: string | Date | null) {
  const start = startAt ? new Date(startAt) : new Date(Date.now() + 60 * 60 * 1000);
  const safeStart = Number.isNaN(start.getTime())
    ? new Date(Date.now() + 60 * 60 * 1000)
    : start;
  const end = endAt ? new Date(endAt) : new Date(safeStart.getTime() + 2 * 60 * 60 * 1000);
  const safeEnd =
    Number.isNaN(end.getTime()) || end.getTime() <= safeStart.getTime()
      ? new Date(safeStart.getTime() + 2 * 60 * 60 * 1000)
      : end;
  return { start: safeStart, end: safeEnd };
}

function formatCalendarApiError(raw: string): string {
  const msg = String(raw || '');
  if (/has not been used|is disabled|ACCESS_TOKEN_SCOPE_insufficient|accessNotConfigured/i.test(msg)) {
    return (
      'Enable the Google Calendar API for project inviteo-2411, wait ~1 minute, then retry.\n\n' +
      'https://console.developers.google.com/apis/api/calendar-json.googleapis.com/overview?project=284008052369'
    );
  }
  return msg;
}

async function calendarFetch(path: string, accessToken: string, init?: RequestInit) {
  const res = await fetch(`${CALENDAR_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: { message?: string } })?.error?.message ||
      `Calendar API error (${res.status})`;
    throw new Error(formatCalendarApiError(message));
  }
  return data as Record<string, unknown>;
}

function extractMeetUrl(event: Record<string, unknown>): string | null {
  if (typeof event.hangoutLink === 'string' && event.hangoutLink) {
    return event.hangoutLink;
  }
  const conference = event.conferenceData as
    | { entryPoints?: Array<{ entryPointType?: string; uri?: string }> }
    | undefined;
  const video = conference?.entryPoints?.find((ep) => ep.entryPointType === 'video' && ep.uri);
  if (video?.uri) return video.uri;
  return null;
}

/** Create a Meet link using an existing Google access token (no extra popup). */
export async function createGoogleMeetLinkWithToken(
  accessToken: string,
  opts: {
    title: string;
    startAt?: string | Date | null;
    endAt?: string | Date | null;
    timeZone?: string;
  }
): Promise<{ meetUrl: string; eventId: string; htmlLink?: string }> {
  const safeTitle = (opts.title || 'inviteo Event').trim().slice(0, 120) || 'inviteo Event';
  const { start, end } = resolveWindow(opts.startAt, opts.endAt);
  const timeZone =
    opts.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const requestId = `inviteo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  const event = await calendarFetch(
    '/calendars/primary/events?conferenceDataVersion=1&fields=id,hangoutLink,htmlLink,conferenceData',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        summary: safeTitle,
        description: 'Meeting created by inviteo for your invitation guests.',
        start: { dateTime: toRfc3339(start), timeZone },
        end: { dateTime: toRfc3339(end), timeZone },
        conferenceData: {
          createRequest: {
            requestId,
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
      }),
    }
  );

  const meetUrl = extractMeetUrl(event);
  if (!meetUrl) {
    throw new Error('Google Calendar did not return a Meet link. Try again in a moment.');
  }
  const eventId = typeof event.id === 'string' ? event.id : '';
  const htmlLink = typeof event.htmlLink === 'string' ? event.htmlLink : undefined;
  return { meetUrl, eventId, htmlLink };
}

async function getGoogleAccessTokenWithCalendarScope(user: User | null): Promise<string> {
  const provider = buildGoogleAuthProviderForMeet();
  provider.setCustomParameters({ prompt: 'consent', include_granted_scopes: 'true' });
  const result = await signInWithPopup(auth, provider);
  const accessToken = accessTokenFromCredential(result);
  if (!accessToken) {
    throw new Error('Google did not return a Calendar access token. Try again.');
  }
  void user;
  return accessToken;
}

/**
 * Creates a Google Calendar event with an attached Meet conference and returns the join URL.
 */
export async function createGoogleMeetLink(
  opts: {
    title: string;
    startAt?: string | Date | null;
    endAt?: string | Date | null;
    timeZone?: string;
  },
  user: User | null
): Promise<{ meetUrl: string; eventId: string; htmlLink?: string }> {
  const accessToken = await getGoogleAccessTokenWithCalendarScope(user);
  return createGoogleMeetLinkWithToken(accessToken, opts);
}
