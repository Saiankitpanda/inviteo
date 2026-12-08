'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { ArrowRight } from 'lucide-react';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { trackPublicEvent } from '@/lib/analytics';
import styles from '@/components/landing/LandingSections.module.css';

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
    title: 'Create Your Event',
    titleHi: 'अपना इवेंट बनाएं',
    copy: 'Set a title, choose the date and location, and add the details guests need before attending. Pick an invitation style that reflects the occasion and preview how it will look on a guest’s device — everything stays together on one dedicated event page.',
    copyHi: 'शीर्षक तय करें, तिथि और स्थान चुनें, और वे विवरण जोड़ें जो मेहमानों को आने से पहले चाहिए। ऐसा निमंत्रण स्टाइल चुनें जो मौके से मेल खाता हो और देखें कि वह मेहमान की स्क्रीन पर कैसा दिखेगा — सब कुछ एक ही समर्पित इवेंट पेज पर रहता है।',
    href: '/app/events/new',
    action: 'Start an invite',
    actionHi: 'निमंत्रण शुरू करें',
  },
  {
    num: '02',
    title: 'Share Your Invitation',
    titleHi: 'अपना निमंत्रण साझा करें',
    copy: 'Share your event page using its unique invitation link. Send it through WhatsApp, email, social media or your preferred messaging service. Guests can return to the same page whenever they need to check the event details.',
    copyHi: 'अपने इवेंट पेज को उसके अनूठे निमंत्रण लिंक से साझा करें। लिंक WhatsApp, ईमेल, सोशल मीडिया या अपनी पसंदीदा मैसेजिंग सेवा से भेजें। मेहमान जब भी इवेंट विवरण देखना चाहें, उसी पेज पर वापस आ सकते हैं।',
    href: '/sample#sample-rsvp',
    action: 'Try a sample RSVP',
    actionHi: 'सैंपल RSVP आज़माएं',
  },
  {
    num: '03',
    title: 'Track RSVPs',
    titleHi: 'RSVP ट्रैक करें',
    copy: 'Review guest responses from your event dashboard. Use confirmed attendance to plan food, seating, arrangements and capacity — and share updates and schedule reminders for guests who haven’t responded yet.',
    copyHi: 'अपने इवेंट डैशबोर्ड से मेहमानों के जवाब देखें। खाने, बैठने की व्यवस्था और क्षमता की योजना पक्की उपस्थिति से बनाएं — और जिन मेहमानों ने अभी जवाब नहीं दिया उनके लिए अपडेट और रिमाइंडर शेड्यूल करें।',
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

/**
 * The original first-screen experience: hero, invitation gallery and the
 * three-step journey (which doubles as the "how it works" section).
 * Extracted from the previous client homepage so the new publisher-content
 * sections can live in server-rendered components. Fully bilingual (en/hi).
 */
export function HomeShowcase() {
  const { tr, locale } = useAppTheme();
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
            <Link
              href="/app/events/new"
              onClick={() => trackPublicEvent('create_event_clicked', { source: 'hero' })}
            >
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

      <section
        id="how-it-works"
        className={`${styles.bleed} ${styles.journey} scroll-mt-24`}
        aria-labelledby="journey-title"
      >
        <div className={styles.journeyHead}>
          <h2 id="journey-title">
            {tr('Create', 'बनाएं')} <span aria-hidden="true">→</span> {tr('Share', 'शेयर करें')}{' '}
            <span aria-hidden="true">→</span> {tr('Track', 'ट्रैक करें')}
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
