import React from 'react';
import type { InviteThemeConfig } from '@/lib/themes';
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
  switch (theme.id) {
    case 'dinner':
      return (
        <div className={styles.card}>
          <div className={styles.row}>
            <DateMark month="DEC" day="6" />
            <p className={styles.kicker}>Rooftop</p>
          </div>
          <p className={`${styles.serif} ${styles.title}`}>Supper</p>
          <div className={styles.rule} />
          <div className={styles.skyline} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className={styles.meta}>Table for eight. 8pm. Bring a bottle.</p>
        </div>
      );
    case 'birthday':
      return (
        <div className={`${styles.card} ${styles.sleep}`}>
          <DateMark month="DEC" day="12" />
          <p className={`${styles.sans} ${styles.titleSm}`}>Sleepover</p>
          <div className={styles.blanket} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className={styles.sticker}>bring a pillow</p>
          <p className={styles.meta}>Lights out late. Stay the night.</p>
        </div>
      );
    case 'house-party':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.party}`}>
          <p className={styles.door}>party</p>
          <p className={`${styles.sans} ${styles.house}`}>HOUSE</p>
          <div className={styles.lights} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <DateMark month="DEC" day="27" />
          <p className={styles.meta}>One floor. The playlist is already on.</p>
        </div>
      );
    case 'festival':
      return (
        <div className={`${styles.card} ${styles.sangeet}`}>
          <p className={styles.band}>Sangeet</p>
          <p className={styles.bandAlt}>night</p>
          <DateMark month="DEC" day="14" />
          <p className={styles.meta}>Mehendi first. Dancing after dark.</p>
        </div>
      );
    case 'wedding':
      return (
        <div className={`${styles.card} ${styles.wedding}`}>
          <p className={styles.when}>4 January</p>
          <div className={styles.fine} />
          <p className={`${styles.serif} ${styles.names}`}>Anaya</p>
          <p className={styles.amp}>&amp;</p>
          <p className={`${styles.serif} ${styles.names}`}>Kabir</p>
          <div className={styles.fine} />
          <p className={styles.meta}>Ivory hall. Half past six.</p>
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
          <p className={`${styles.serif} ${styles.titleSm}`}>Brunch</p>
          <DateMark month="DEC" day="8" />
          <p className={styles.meta}>In the garden. Come hungry.</p>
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
          <p className={`${styles.sans} ${styles.titleSm}`}>Bonfire</p>
          <DateMark month="DEC" day="20" />
          <p className={styles.meta}>Blankets on the sand. After sunset.</p>
        </div>
      );
    case 'meetup':
      return (
        <div className={styles.card}>
          <div className={styles.row}>
            <p className={styles.fri}>Fri</p>
            <DateMark month="DEC" day="6" />
          </div>
          <p className={`${styles.sans} ${styles.titleSm}`}>Plans</p>
          <div className={styles.blueRule} />
          <p className={styles.meta}>The usual spot. First round is on us.</p>
        </div>
      );
    case 'graduation':
      return (
        <div className={styles.card}>
          <p className={styles.kicker}>Your turn</p>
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
          <p className={`${styles.sans} ${styles.titleSm}`}>Game night</p>
          <DateMark month="DEC" day="18" />
          <p className={styles.meta}>Bring a game. Or just show up.</p>
        </div>
      );
    case 'birthday-party':
      return (
        <div className={`${styles.card} ${styles.sleep}`}>
          <DateMark month="DEC" day="9" />
          <p className={`${styles.sans} ${styles.titleSm}`}>Birthday</p>
          <div className={styles.cake} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className={styles.sticker}>party</p>
          <p className={styles.meta}>Cake at 4. Come as you are.</p>
        </div>
      );
    case 'welcome-home':
      return (
        <div className={styles.card}>
          <p className={styles.kicker}>Home</p>
          <p className={`${styles.serif} ${styles.titleHome}`}>Welcome home</p>
          <div className={styles.home} aria-hidden="true">
            <i />
          </div>
          <DateMark month="DEC" day="21" />
          <p className={styles.meta}>The door is open. Shoes off.</p>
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
          <p className={`${styles.sans} ${styles.titleSm}`}>Christmas</p>
          <DateMark month="DEC" day="25" />
          <p className={styles.meta}>Lights on. Cocoa after.</p>
        </div>
      );
    case 'studio-loft':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.studio}`}>
          <p className={styles.gallery}>Gallery</p>
          <p className={`${styles.sans} ${styles.house}`}>OPEN</p>
          <div className={styles.launch}>
            <span>6pm</span>
            <DateMark month="DEC" day="11" />
          </div>
          <p className={styles.meta}>White walls. Lime light.</p>
        </div>
      );
    default:
      return (
        <div className={theme.isDark ? `${styles.card} ${styles.ink}` : styles.card}>
          <DateMark month="DEC" day="6" />
          <p className={`${styles.sans} ${styles.titleSm}`}>{theme.name}</p>
          <p className={styles.meta}>{theme.category}</p>
        </div>
      );
  }
}

export function ThemeInviteArt({ theme }: { theme: InviteThemeConfig }) {
  return <Art theme={theme} />;
}
