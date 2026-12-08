'use client';

import React from 'react';
import type { InviteThemeConfig } from '@/lib/themes';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { themeCategoryLabel, themeName } from '@/lib/themesHi';
import styles from './ThemeInviteArt.module.css';

function DateMark({ month, day }: { month: string; day: string }) {
  return (
    <p className={styles.date}>
      <span>{month}</span>
      <b>{day}</b>
    </p>
  );
}

function Art({ theme }: { theme: InviteThemeConfig }) {
  const { locale, tr } = useAppTheme();
  const dec = tr('DEC', 'दिस॰');
  switch (theme.id) {
    case 'dinner':
      return (
        <div className={styles.card}>
          <div className={styles.row}>
            <DateMark month={dec} day="6" />
            <p className={styles.kicker}>{tr('Rooftop', 'रूफ़टॉप')}</p>
          </div>
          <p className={`${styles.serif} ${styles.title}`}>{tr('Supper', 'डिनर')}</p>
          <div className={styles.rule} />
          <div className={styles.skyline} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className={styles.meta}>{tr('Table for eight. 8pm. Bring a bottle.', 'आठ लोगों की टेबल। रात 8 बजे। एक बोतल साथ लाना।')}</p>
        </div>
      );
    case 'birthday':
      return (
        <div className={`${styles.card} ${styles.sleep}`}>
          <DateMark month={dec} day="12" />
          <p className={`${styles.sans} ${styles.titleSm}`}>{tr('Sleepover', 'स्लीपओवर')}</p>
          <div className={styles.blanket} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className={styles.sticker}>{tr('bring a pillow', 'तकिया लाना')}</p>
          <p className={styles.meta}>{tr('Lights out late. Stay the night.', 'लाइटें देर से बंद होंगी। रात यहीं रुकना।')}</p>
        </div>
      );
    case 'house-party':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.party}`}>
          <p className={styles.door}>{tr('party', 'पार्टी')}</p>
          <p className={`${styles.sans} ${styles.house}`}>{tr('HOUSE', 'हाउस')}</p>
          <div className={styles.lights} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <DateMark month={dec} day="27" />
          <p className={styles.meta}>{tr('One floor. The playlist is already on.', 'एक फ़्लोर। प्लेलिस्ट पहले से चालू है।')}</p>
        </div>
      );
    case 'festival':
      return (
        <div className={`${styles.card} ${styles.sangeet}`}>
          <p className={styles.band}>{tr('Sangeet', 'संगीत')}</p>
          <p className={styles.bandAlt}>{tr('night', 'नाइट')}</p>
          <DateMark month={dec} day="14" />
          <p className={styles.meta}>{tr('Mehendi first. Dancing after dark.', 'पहले मेहंदी। शाम ढलते ही नाच-गाना।')}</p>
        </div>
      );
    case 'wedding':
      return (
        <div className={`${styles.card} ${styles.wedding}`}>
          <p className={styles.when}>{tr('4 January', '4 जनवरी')}</p>
          <div className={styles.fine} />
          <p className={`${styles.serif} ${styles.names}`}>{tr('Anaya', 'अनाया')}</p>
          <p className={styles.amp}>&amp;</p>
          <p className={`${styles.serif} ${styles.names}`}>{tr('Kabir', 'कबीर')}</p>
          <div className={styles.fine} />
          <p className={styles.meta}>{tr('Ivory hall. Half past six.', 'आइवरी हॉल। शाम साढ़े छह बजे।')}</p>
        </div>
      );
    case 'garden-brunch':
      return (
        <div className={`${styles.card} ${styles.garden}`}>
          <svg className={styles.leaf} viewBox="0 0 120 48" aria-hidden="true">
            <ellipse cx="28" cy="24" rx="22" ry="14" fill="#8cffcb" />
            <path
              d="M18 30c16-20 48-26 92-28-8 16-18 28-42 34-16 4-36 2-50-6z"
              fill="none"
              stroke="#151515"
              strokeWidth="1.6"
            />
            <path d="M24 28c14-8 36-14 62-18" fill="none" stroke="#151515" strokeWidth="1.2" />
          </svg>
          <p className={`${styles.serif} ${styles.titleSm}`}>{tr('Brunch', 'ब्रंच')}</p>
          <DateMark month={dec} day="8" />
          <p className={styles.meta}>{tr('In the garden. Come hungry.', 'बगीचे में। भूखे आना।')}</p>
        </div>
      );
    case 'beach-bonfire':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.shore}`}>
          <div className={styles.sun} aria-hidden="true" />
          <div className={styles.waves} aria-hidden="true">
            <i />
            <i />
          </div>
          <p className={`${styles.sans} ${styles.titleSm}`}>{tr('Bonfire', 'बोनफ़ायर')}</p>
          <DateMark month={dec} day="20" />
          <p className={styles.meta}>{tr('Blankets on the sand. After sunset.', 'रेत पर कंबल। सूरज ढलने के बाद।')}</p>
        </div>
      );
    case 'meetup':
      return (
        <div className={styles.card}>
          <div className={styles.row}>
            <p className={styles.fri}>{tr('Fri', 'शुक्र')}</p>
            <DateMark month={dec} day="6" />
          </div>
          <p className={`${styles.sans} ${styles.titleSm}`}>{tr('Plans', 'प्लान')}</p>
          <div className={styles.blueRule} />
          <p className={styles.meta}>{tr('The usual spot. First round is on us.', 'वही पुरानी जगह। पहला राउंड हमारी तरफ़ से।')}</p>
        </div>
      );
    case 'graduation':
      return (
        <div className={styles.card}>
          <p className={styles.kicker}>{tr('Your turn', 'तुम्हारी बारी')}</p>
          <div className={styles.dice} aria-hidden="true">
            <span className={styles.die}>
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className={`${styles.die} ${styles.dieAlt}`}>
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <p className={`${styles.sans} ${styles.titleSm}`}>{tr('Game night', 'गेम नाइट')}</p>
          <DateMark month={dec} day="18" />
          <p className={styles.meta}>{tr('Bring a game. Or just show up.', 'कोई गेम लाओ। या बस आ जाओ।')}</p>
        </div>
      );
    case 'birthday-party':
      return (
        <div className={`${styles.card} ${styles.sleep}`}>
          <DateMark month={dec} day="9" />
          <p className={`${styles.sans} ${styles.titleSm}`}>{tr('Birthday', 'बर्थडे')}</p>
          <div className={styles.cake} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className={styles.sticker}>{tr('party', 'पार्टी')}</p>
          <p className={styles.meta}>{tr('Cake at 4. Come as you are.', 'चार बजे केक। जैसे हो वैसे आ जाओ।')}</p>
        </div>
      );
    case 'welcome-home':
      return (
        <div className={styles.card}>
          <p className={styles.kicker}>{tr('Home', 'घर')}</p>
          <p className={`${styles.serif} ${styles.titleHome}`}>{tr('Welcome home', 'वेलकम होम')}</p>
          <div className={styles.home} aria-hidden="true">
            <i />
          </div>
          <DateMark month={dec} day="21" />
          <p className={styles.meta}>{tr('The door is open. Shoes off.', 'दरवाज़ा खुला है। जूते बाहर उतारना।')}</p>
        </div>
      );
    case 'christmas-party':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.christmas}`}>
          <div className={styles.tree} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p className={`${styles.sans} ${styles.titleSm}`}>{tr('Christmas', 'क्रिसमस')}</p>
          <DateMark month={dec} day="25" />
          <p className={styles.meta}>{tr('Lights on. Cocoa after.', 'लाइटें जलाओ। फिर कोको।')}</p>
        </div>
      );
    case 'studio-loft':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.studio}`}>
          <p className={styles.gallery}>{tr('Gallery', 'गैलरी')}</p>
          <p className={`${styles.sans} ${styles.house}`}>{tr('OPEN', 'ओपन')}</p>
          <div className={styles.launch}>
            <span>{tr('6pm', 'शाम 6 बजे')}</span>
            <DateMark month={dec} day="11" />
          </div>
          <p className={styles.meta}>{tr('White walls. Lime light.', 'सफ़ेद दीवारें। लाइम लाइट।')}</p>
        </div>
      );
    default:
      return (
        <div className={theme.isDark ? `${styles.card} ${styles.ink}` : styles.card}>
          <DateMark month={dec} day="6" />
          <p className={`${styles.sans} ${styles.titleSm}`}>{themeName(theme, locale)}</p>
          <p className={styles.meta}>{themeCategoryLabel(theme.category, locale)}</p>
        </div>
      );
  }
}

export function ThemeInviteArt({ theme }: { theme: InviteThemeConfig }) {
  return <Art theme={theme} />;
}
