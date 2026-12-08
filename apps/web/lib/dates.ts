/**
 * Deterministic date helpers for server + client rendering.
 *
 * JS Date methods like getDate() and toLocaleString() resolve against the
 * runtime's LOCAL timezone, which differs between the Vercel build container
 * (UTC) and a visitor's browser (e.g. Asia/Kolkata). Rendering those values
 * into prerendered HTML causes React hydration mismatches. Every date shown
 * in server-rendered markup must use an explicit timeZone.
 */

/** Short month name (e.g. "Dec") for an ISO string, in an explicit zone. */
export function badgeMonth(startAt?: string | null, timeZone?: string): string | null {
  if (!startAt) return null;
  const parsed = new Date(startAt);
  if (isNaN(parsed.getTime())) return null;
  try {
    return parsed.toLocaleString('en', {
      month: 'short',
      timeZone: timeZone || 'UTC',
    });
  } catch {
    return parsed.toLocaleString('en', { month: 'short', timeZone: 'UTC' });
  }
}

const HI_MONTH_SHORT: Record<string, string> = {
  jan: 'जन',
  feb: 'फ़र',
  mar: 'मार्च',
  apr: 'अप्रै',
  may: 'मई',
  jun: 'जून',
  jul: 'जुला',
  aug: 'अग',
  sep: 'सित',
  oct: 'अक्टू',
  nov: 'नव',
  dec: 'दिस',
};

/** Hindi short month for an English `badgeMonth` result; other locales pass through. */
export function localizeMonthBadge(month: string | null, locale: string): string | null {
  if (!month || locale !== 'hi') return month;
  return HI_MONTH_SHORT[month.slice(0, 3).toLowerCase()] ?? month;
}

/** Day of month (e.g. "20") for an ISO string, in an explicit zone. */
export function badgeDay(startAt?: string | null, timeZone?: string): string | null {
  if (!startAt) return null;
  const parsed = new Date(startAt);
  if (isNaN(parsed.getTime())) return null;
  try {
    return new Intl.DateTimeFormat('en', {
      day: 'numeric',
      timeZone: timeZone || 'UTC',
    }).format(parsed);
  } catch {
    return String(parsed.getUTCDate());
  }
}

/** "Sat, Dec 5, 7:30 PM" style date in an explicit zone. */
export function formatEventWhen(
  startAt?: string | null,
  timeZone?: string,
): string {
  if (!startAt) return 'Date & time TBA';
  try {
    return new Date(startAt).toLocaleString('en', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timeZone || 'UTC',
    });
  } catch {
    return startAt;
  }
}

/** The browser's resolved IANA zone, for client-only interactive previews. */
export function clientTimeZone(): string {
  if (typeof Intl === 'undefined') return 'UTC';
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}
