'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { getFontById, getThemeById } from '@/lib/themes';
import { ArrowRight } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

const INVITES = [
  {
    themeId: 'birthday',
    title: 'Birthday Soirée',
    when: 'Sat 5 Dec · 7:00 PM',
    where: 'Meera’s flat',
    tape: true,
  },
  {
    themeId: 'wedding',
    title: 'Sangeet & Wedding',
    when: 'Sun 14 Dec · 6:30 PM',
    where: 'Ivory hall',
  },
  {
    themeId: 'dinner',
    title: 'Candlelit Dinner',
    when: 'Sat 20 Dec · 8:00 PM',
    where: 'Supper club',
  },
  {
    themeId: 'midnight-disco',
    title: 'Neon House Party',
    when: 'Sun 27 Dec · 10:00 PM',
    where: 'After midnight',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Create',
    copy: 'Choose a theme and personalise your invitation.',
    href: '/app/events/new',
    action: 'Start an invite',
  },
  {
    num: '02',
    title: 'Share',
    copy: 'Send one link and let everyone RSVP.',
    href: '/sample#sample-rsvp',
    action: 'Try a sample RSVP',
  },
  {
    num: '03',
    title: 'Celebrate',
    copy: 'Keep track of guests and enjoy the event.',
    href: '/app',
    action: 'Open the workspace',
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

export default function HomePage() {
  return (
    <div className="relative">
      <section className={styles.hero}>
        <p className={`${styles.kicker} ${styles.pop}`}>
          <span aria-hidden="true">✶</span>
          Digital invitations, human plans
        </p>
        <h1 className={styles.headline}>
          Life happens <em>together.</em>
          <span className={styles.sticker}>you’re invited</span>
        </h1>
        <p className={styles.lede}>
          One link for the invite, the RSVPs, and the chatter in between. No app. No group-chat
          archaeology.
        </p>
        <div className={styles.actions}>
          <Link href="/app/events/new">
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
          Takes about 30 seconds · Preview, then share anywhere
        </p>
      </section>

      <section
        className={`${styles.bleed} ${styles.stageBand}`}
        aria-label="Illustrative conversation"
      >
        <HomeDemoAnimation />
      </section>

      <section
        className={`${styles.bleed} ${styles.gallery}`}
        aria-labelledby="invite-gallery-title"
      >
        <div className={styles.galleryHead}>
          <h2 id="invite-gallery-title">
            Invitations, not templates
            <span className={styles.pinkMark}>four ways in</span>
          </h2>
          <p className={`${styles.fine} text-muted`}>Real covers. Open any of them.</p>
        </div>
        <div className={styles.sheets}>
          {INVITES.map((item) => {
            const theme = getThemeById(item.themeId);
            const font = getFontById(theme.defaultFont);
            return (
              <Link
                key={item.themeId}
                href={`/sample?theme=${item.themeId}`}
                className={styles.sheet}
                style={{ background: theme.colors.canvas, color: theme.colors.text }}
              >
                {item.tape ? <span className={styles.tape}>Soirée</span> : null}
                <img className={styles.cover} src={theme.coverPath} alt="" />
                <div className={styles.sheetBody}>
                  <p className={styles.sheetKicker}>{theme.name}</p>
                  <h3 className={styles.sheetTitle} style={{ fontFamily: font.displayFont }}>
                    {item.title}
                  </h3>
                  <p className={styles.sheetMeta} style={{ color: theme.colors.muted }}>
                    {item.when}
                    <br />
                    {item.where}
                  </p>
                  <span className={styles.preview}>Preview</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={`${styles.bleed} ${styles.journey}`} aria-labelledby="journey-title">
        <div className={styles.journeyHead}>
          <h2 id="journey-title">
            Create <span aria-hidden="true">→</span> Share <span aria-hidden="true">→</span>{' '}
            Celebrate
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
