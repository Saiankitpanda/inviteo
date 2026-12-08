import React from 'react';
import { Palette, ListChecks, Share2, MessageCircle, Lock, Smartphone, Globe, PencilLine } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Eight substantive, code-verified feature entries. Every claim below maps
 * to shipped functionality (themes/editor, RSVP API + guest list, share/QR,
 * comments/announcements/polls/reminders, unlisted + password + hidden
 * address, responsive layouts, browser-only guest flow, post-publish edits).
 */
const FEATURES = [
  {
    icon: Palette,
    title: 'Beautiful Digital Invitation Pages',
    copy: 'Start from a studio of occasion themes, then make the page yours: fonts, background effects, cover art and accent colours. Every invitation opens as a designed page with the date, venue and details clearly laid out — and the live 3D preview shows exactly how it will look on a guest\u2019s phone.',
  },
  {
    icon: ListChecks,
    title: 'RSVP Tracking',
    copy: 'Guests respond with Going, Maybe or Can\u2019t make it, plus the number of extra guests where you allow them. Responses land in your guest list with live counts, so you can plan food, seating and capacity from confirmed attendance instead of guessing.',
  },
  {
    icon: Share2,
    title: 'One-Link Sharing',
    copy: 'Every event gets one link that carries the invitation, the details and the RSVP. Share it on WhatsApp, by email or anywhere you chat. Guests can also open a QR code, add the event to their calendar and download an .ics file for Apple Calendar or Outlook.',
  },
  {
    icon: MessageCircle,
    title: 'Guest Communication',
    copy: 'Keep the conversation with the invitation. Guests can leave comments, and hosts can post announcements, run polls and share playlists or links in the event room. Schedule reminders for everyone or only the guests who haven\u2019t responded yet — and cancel them anytime.',
  },
  {
    icon: Lock,
    title: 'Event Privacy Controls',
    copy: 'Invitations are unlisted by default: only people with the link can open them, and invitation pages are kept out of search engines. Add an optional password, or hide the exact venue until a guest responds. Guest contact details stay visible only to you.',
  },
  {
    icon: Smartphone,
    title: 'Mobile-Optimized Experience',
    copy: 'Invitations are built for phone screens first. Guests open the link in any browser and can read the details, respond and get directions in a few taps. Every page is tested from small phones through wide desktop screens, in light and dark mode.',
  },
  {
    icon: Globe,
    title: 'No App Download Required',
    copy: 'Guests never install anything: the invitation lives on the web and works in any modern browser. To respond, guests simply sign in with their Google account so their RSVP is saved to them — no new password to remember and no new app to learn.',
  },
  {
    icon: PencilLine,
    title: 'Event Updates',
    copy: 'Changed the venue or the time? Edit your event and the same link serves the updated details, so guests always see the current version. Editing the page doesn\u2019t notify guests on its own — use a scheduled reminder or an announcement when you want everyone to know something changed.',
  },
];

export function PlatformFeatures() {
  return (
    <section
      id="features"
      className={`${styles.bleed} ${styles.contentBand} scroll-mt-24`}
      aria-labelledby="features-title"
    >
      <div className={styles.bandHead}>
        <h2 id="features-title">Everything a great invitation needs</h2>
        <p className={styles.bandLede}>
          One page for the invitation, the responses and the conversation — with the controls a
          host actually uses.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title}>
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl border border-border bg-surface">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold leading-snug">{feature.title}</h3>
              </div>
              <p className="mt-3 text-sm text-muted leading-relaxed">{feature.copy}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
