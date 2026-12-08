/**
 * Privacy-conscious public analytics events (Vercel Analytics).
 *
 * Events are generic, aggregate signals of genuine engagement — they never
 * carry event names, guest names, emails, phone numbers, venue addresses,
 * invitation tokens, private event identifiers or message content.
 *
 * See ADSENSE_READINESS_REPORT.md for how the operator verifies real usage.
 */
import { track } from '@vercel/analytics';

export const ANALYTICS_ENABLED = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== 'false';

export type PublicEventName =
  | 'public_landing_view'
  | 'create_event_clicked'
  | 'event_creation_started'
  | 'event_created'
  | 'invitation_link_copied'
  | 'faq_opened'
  | 'contact_submitted';

const ALLOWED_EVENTS = new Set<PublicEventName>([
  'public_landing_view',
  'create_event_clicked',
  'event_creation_started',
  'event_created',
  'invitation_link_copied',
  'faq_opened',
  'contact_submitted',
]);

type EventProperties = Record<string, string | number | boolean | null | undefined>;

/** Fire a whitelisted public event. Silently no-ops when disabled or disallowed. */
export function trackPublicEvent(name: string, properties?: EventProperties): void {
  if (!ANALYTICS_ENABLED || typeof window === 'undefined') return;
  if (!ALLOWED_EVENTS.has(name as PublicEventName)) return;
  try {
    track(name, properties);
  } catch {
    // Analytics must never break the product experience.
  }
}
