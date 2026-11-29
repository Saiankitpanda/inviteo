/**
 * Shared URL normalization and provider helpers for Google Drive, Spotify, and Google Maps.
 */

export function normalizeExternalUrl(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidDriveUrl(raw?: string | null): boolean {
  const normalized = normalizeExternalUrl(raw);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return (
      parsed.hostname === 'drive.google.com' ||
      parsed.hostname.endsWith('.drive.google.com') ||
      parsed.hostname === 'docs.google.com'
    );
  } catch {
    return false;
  }
}

export function getSpotifyEmbedUrl(raw?: string | null): string | null {
  const normalized = normalizeExternalUrl(raw);
  if (!normalized) return null;
  try {
    const parsed = new URL(normalized);
    if (parsed.hostname !== 'open.spotify.com' && parsed.hostname !== 'play.spotify.com') {
      return null;
    }
    const match = parsed.pathname.match(/^(?:\/intl-[a-z-]+)?\/(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]+)/);
    if (!match) return null;
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
  } catch {
    return null;
  }
}

export function buildGoogleMapsSearchUrl(query?: string | null): string {
  const trimmed = (query || '').trim();
  if (!trimmed) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}

/** Builds a Google Calendar “quick add” URL for the given event window. */
export function buildGoogleCalendarUrl(input: {
  title: string;
  startAt: string;
  endAt?: string | null;
  details?: string;
  location?: string;
}): string {
  const start = new Date(input.startAt);
  if (Number.isNaN(start.getTime())) return '';
  const end = input.endAt ? new Date(input.endAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const safeEnd = Number.isNaN(end.getTime()) || end.getTime() <= start.getTime()
    ? new Date(start.getTime() + 2 * 60 * 60 * 1000)
    : end;
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: input.title,
    dates: `${fmt(start)}/${fmt(safeEnd)}`,
    details: input.details || '',
    location: input.location || '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
