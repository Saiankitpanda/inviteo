'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { ArrowRight } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';
import { useAppTheme } from '@/lib/context/ThemeContext';

const INVITES = [
  {
    themeId: 'birthday',
    title: 'Birthday Soirée',
    titleHi: 'बर्थडे पार्टी',
    when: 'Sat 5 Dec · 7:00 PM',
    whenHi: 'शनि 5 दिसंबर · शाम 7:00 बजे',
    where: 'Meera’s flat',
    whereHi: 'मीरा का फ़्लैट',
    startAt: '2026-12-05T19:00:00Z',
    emojis: ['🎉', '🎂', '🥂', '✨'],
  },
  {
    themeId: 'wedding',
    title: 'Sangeet & Wedding',
    titleHi: 'संगीत और शादी',
    when: 'Sun 14 Dec · 6:30 PM',
    whenHi: 'रवि 14 दिसंबर · शाम 6:30 बजे',
    where: 'Ivory hall',
    whereHi: 'आइवरी हॉल',
    startAt: '2026-12-14T18:30:00Z',
    emojis: ['💐', '🪔', '💃', '🥂'],
  },
  {
    themeId: 'dinner',
    title: 'Candlelit Dinner',
    titleHi: 'कैंडललाइट डिनर',
    when: 'Sat 20 Dec · 8:00 PM',
    whenHi: 'शनि 20 दिसंबर · रात 8:00 बजे',
    where: 'Supper club',
    whereHi: 'सपर क्लब',
    startAt: '2026-12-20T20:00:00Z',
    emojis: ['🕯️', '🍷', '🍕', '✨'],
  },
  {
    themeId: 'midnight-disco',
    title: 'Neon House Party',
    titleHi: 'नियॉन हाउस पार्टी',
    when: 'Sun 27 Dec · 10:00 PM',
    whenHi: 'रवि 27 दिसंबर · रात 10:00 बजे',
    where: 'After midnight',
    whereHi: 'आधी रात के बाद',
    startAt: '2026-12-27T22:00:00Z',
    emojis: ['🪩', '🎧', '🔥', '🍸'],
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Create',
    titleHi: 'बनाएं',
    copy: 'Pick a look and make the invite yours.',
    copyHi: 'एक लुक चुनें और निमंत्रण को अपना बनाएं।',
    href: '/app/events/new',
    action: 'Start an invite',
    actionHi: 'निमंत्रण शुरू करें',
  },
  {
    num: '02',
    title: 'Share',
    titleHi: 'शेयर करें',
    copy: 'Send one link so everyone can RSVP.',
    copyHi: 'बस एक लिंक भेजें, ताकि सब RSVP कर सकें।',
    href: '/sample#sample-rsvp',
    action: 'Try a sample RSVP',
    actionHi: 'सैंपल RSVP आज़माएं',
  },
  {
    num: '03',
    title: 'Celebrate',
    titleHi: 'जश्न मनाएं',
    copy: 'See who’s coming, then go enjoy it.',
    copyHi: 'देखें कौन आ रहा है, फिर जश्न का मज़ा लें।',
    href: '/app',
    action: 'See your plans',
    actionHi: 'अपने प्लान देखें',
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
  const { tr, locale } = useAppTheme();
  return (
    <div className="relative">
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={`${styles.kicker} ${styles.pop}`}>
            <span aria-hidden="true">✶</span>
            {tr('For plans you make with people', 'उन प्लान्स के लिए जो आप अपनों के साथ बनाते हैं')}
          </p>
          <h1 className={styles.headline}>
            {locale === 'hi' ? (
              <>ज़िंदगी का मज़ा <em>साथ में है।</em></>
            ) : (
              <>Life happens <em>together.</em></>
            )}
          </h1>
          <p className={styles.sticker}>{tr('you’re invited', 'आप आमंत्रित हैं')}</p>
          <p className={styles.lede}>
            {tr(
              'One link for the invite, the RSVPs and the chat in between. No app to download.',
              'निमंत्रण, RSVP और बीच की बातचीत के लिए बस एक लिंक। कोई ऐप डाउनलोड नहीं करना।',
            )}
          </p>
          <div className={styles.actions}>
            <Link href="/app/events/new">
              <Button variant="primary" size="lg" className="min-h-[44px]">
                {tr('Create an Invitation', 'निमंत्रण बनाएं')}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/sample" className={styles.quietLink}>
              {tr('Open Sample Event', 'सैंपल इवेंट खोलें')}
            </Link>
          </div>
          <p className={`${styles.fine} text-muted`}>
            {tr('About 30 seconds. Have a look, then send it.', 'बस 30 सेकंड। एक नज़र डालें, फिर भेज दें।')}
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
            {tr('A few ways an invite can look', 'निमंत्रण ऐसे भी दिख सकता है')}
            <span className={styles.pinkMark}>{tr('open one', 'कोई एक खोलें')}</span>
          </h2>
          <p className={`${styles.fine} text-muted`}>{tr('Real covers. Tap any of them.', 'असली कवर। किसी पर भी टैप करें।')}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 justify-items-center max-w-5xl mx-auto pt-2">
          {INVITES.map((item) => {
            const theme = getThemeById(item.themeId);
            return (
              <EventPreview3D
                key={item.themeId}
                title={tr(item.title, item.titleHi)}
                description={`${tr(item.when, item.whenHi)} • ${tr(item.where, item.whereHi)}`}
                startAt={item.startAt}
                accentColor={theme.colors.primary}
                badgeColor={theme.colors.badgeBg}
                textColor={theme.colors.onPrimary}
                effect={theme.defaultEffect}
                emojis={item.emojis}
                href={`/sample?theme=${item.themeId}`}
                actionLabel={tr('Preview', 'प्रीव्यू')}
              />
            );
          })}
        </div>
      </section>

      <section className={`${styles.bleed} ${styles.journey}`} aria-labelledby="journey-title">
        <div className={styles.journeyHead}>
          <h2 id="journey-title">
            {tr('Create', 'बनाएं')} <span aria-hidden="true">→</span> {tr('Share', 'शेयर करें')}{' '}
            <span aria-hidden="true">→</span> {tr('Celebrate', 'जश्न मनाएं')}
          </h2>
        </div>
        <ol className={styles.steps}>
          {STEPS.map((step, i) => (
            <li key={step.num} className={styles.step}>
              {i > 0 ? <ArrowMark /> : null}
              <span className={styles.num}>{step.num}</span>
              <h3>{tr(step.title, step.titleHi)}</h3>
              <p>{tr(step.copy, step.copyHi)}</p>
              <Link href={step.href}>{tr(step.action, step.actionHi)}</Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
