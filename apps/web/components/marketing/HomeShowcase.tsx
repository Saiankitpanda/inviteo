'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { ArrowRight } from 'lucide-react';
import { trackPublicEvent } from '@/lib/analytics';
import styles from '@/components/landing/LandingSections.module.css';

const INVITES = [
  {
    themeId: 'birthday',
    title: 'Birthday Soirée',
    when: 'Sat 5 Dec · 7:00 PM',
    where: 'Meera’s flat',
    startAt: '2026-12-05T19:00:00Z',
    emojis: ['🎉', '🎂', '🥂', '✨'],
  },
  {
    themeId: 'wedding',
    title: 'Sangeet & Wedding',
    when: 'Sun 14 Dec · 6:30 PM',
    where: 'Ivory hall',
    startAt: '2026-12-14T18:30:00Z',
    emojis: ['💐', '🪔', '💃', '🥂'],
  },
  {
    themeId: 'dinner',
    title: 'Candlelit Dinner',
    when: 'Sat 20 Dec · 8:00 PM',
    where: 'Supper club',
    startAt: '2026-12-20T20:00:00Z',
    emojis: ['🕯️', '🍷', '🍕', '✨'],
  },
  {
    themeId: 'midnight-disco',
    title: 'Neon House Party',
    when: 'Sun 27 Dec · 10:00 PM',
    where: 'After midnight',
    startAt: '2026-12-27T22:00:00Z',
    emojis: ['🪩', '🎧', '🔥', '🍸'],
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Create Your Event',
    copy: 'Set a title, choose the date and location, and add the details guests need before attending. Pick an invitation style that reflects the occasion and preview how it will look on a guest’s device — everything stays together on one dedicated event page.',
    href: '/app/events/new',
    action: 'Start an invite',
  },
  {
    num: '02',
    title: 'Share Your Invitation',
    copy: 'Share your event page using its unique invitation link. Send it through WhatsApp, email, social media or your preferred messaging service. Guests can return to the same page whenever they need to check the event details.',
    href: '/sample#sample-rsvp',
    action: 'Try a sample RSVP',
  },
  {
    num: '03',
    title: 'Track RSVPs',
    copy: 'Review guest responses from your event dashboard. Use confirmed attendance to plan food, seating, arrangements and capacity — and share updates and schedule reminders for guests who haven’t responded yet.',
    href: '/app',
    action: 'See your plans',
  },
];

function ArrowMark() {
  return (
    <svg className={styles.arrow} viewBox="0 0 72 28" width="72" height="28" aria-hidden="true">
      <path
        d="M2 16c18-10 28-10 46-2M48 6l14 8-16 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The original first-screen experience: hero, invitation gallery and the
 * three-step journey (which doubles as the "how it works" section).
 * Extracted verbatim from the previous client homepage so the new
 * publisher-content sections can live in server-rendered components.
 */
export function HomeShowcase() {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    trackPublicEvent('public_landing_view');
  }, []);

  return (
    <div className="relative">
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={`${styles.kicker} ${styles.pop}`}>
            <span aria-hidden="true">✶</span>
            For plans you make with people
          </p>
          <h1 className={styles.headline}>
            Life happens <em>together.</em>
          </h1>
          <p className={styles.sticker}>you’re invited</p>
          <p className={styles.lede}>
            One link for the invite, the RSVPs and the chat in between. No app to download.
          </p>
          <div className={styles.actions}>
            <Link
              href="/app/events/new"
              onClick={() => trackPublicEvent('create_event_clicked', { source: 'hero' })}
            >
              <Button variant="primary" size="lg" className="min-h-[44px]">
                Create an Invitation
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/sample" className={styles.quietLink}>
              Open Sample Event
            </Link>
          </div>
          <p className={`${styles.fine} text-muted`}>
            About 30 seconds. Have a look, then send it.
          </p>
        </div>
        <HomeDemoAnimation />
      </section>

      <section
        className={`${styles.bleed} ${styles.gallery}`}
        aria-labelledby="invite-gallery-title"
      >
        <div className={styles.galleryHead}>
          <h2 id="invite-gallery-title">
            A few ways an invite can look
            <span className={styles.pinkMark}>open one</span>
          </h2>
          <p className={`${styles.fine} text-muted`}>Real covers. Tap any of them.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 justify-items-center max-w-5xl mx-auto pt-2">
          {INVITES.map((item) => {
            const theme = getThemeById(item.themeId);
            return (
              <EventPreview3D
                key={item.themeId}
                title={item.title}
                description={`${item.when} • ${item.where}`}
                startAt={item.startAt}
                accentColor={theme.colors.primary}
                textColor={theme.colors.onPrimary}
                emojis={item.emojis}
                href={`/sample?theme=${item.themeId}`}
                actionLabel="Preview"
              />
            );
          })}
        </div>
      </section>

      <section
        id="how-it-works"
        className={`${styles.bleed} ${styles.journey} scroll-mt-24`}
        aria-labelledby="journey-title"
      >
        <div className={styles.journeyHead}>
          <h2 id="journey-title">
            Create <span aria-hidden="true">→</span> Share <span aria-hidden="true">→</span> Track
          </h2>
        </div>
        <ol className={styles.steps}>
          {STEPS.map((step, i) => (
            <li key={step.num} className={styles.step}>
              {i > 0 ? <ArrowMark /> : null}
              <span className={styles.num}>{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
              <Link href={step.href}>{step.action}</Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
