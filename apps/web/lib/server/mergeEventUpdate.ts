const NESTED_KEYS = ['location', 'rsvpSettings'] as const;

/**
 * Shallow-merges an event update onto the stored event, but merges the nested
 * `location` and `rsvpSettings` objects field by field so a partial update
 * cannot drop the fields it did not send (e.g. capacity, hideUntilRsvp).
 */
export function mergeEventUpdate<T extends Record<string, any>>(
  current: T | null | undefined,
  updates: Record<string, any>,
): Record<string, any> {
  const base: Record<string, any> = { ...(current || {}) };
  const merged: Record<string, any> = { ...base, ...updates };
  for (const key of NESTED_KEYS) {
    const next = updates[key];
    const prev = base[key];
    if (next && typeof next === 'object' && prev && typeof prev === 'object') {
      merged[key] = { ...prev, ...next };
    }
  }
  return merged;
}
