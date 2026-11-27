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
            <span className={styles.meta}>8:00 PM</span>
          </div>
          <p className={`${styles.serif} ${styles.title}`}>Supper</p>
          <div className={styles.rule} />
          <p className={styles.meta}>Rooftop table for eight. Bring a bottle.</p>
        </div>
      );
    case 'birthday':
      return (
        <div className={styles.card}>
          <DateMark month="DEC" day="12" />
          <p className={`${styles.sans} ${styles.titleSm}`}>Birthday riot</p>
          <div className={styles.confetti} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p className={styles.sticker}>you’re invited</p>
          <p className={styles.meta}>Cake at 7. Stay as long as you like.</p>
        </div>
      );
    case 'house-party':
      return (
        <div className={`${styles.card} ${styles.ink}`}>
          <DateMark month="DEC" day="27" />
          <p className={`${styles.sans} ${styles.title}`}>HOUSE</p>
          <p className={`${styles.sticker} ${styles.lime}`}>doors at 10</p>
          <p className={styles.meta}>One link. The whole floor.</p>
        </div>
      );
    case 'festival':
      return (
        <div className={styles.card}>
          <DateMark month="DEC" day="14" />
          <p className={`${styles.sans} ${styles.titleSm}`}>SANGEET</p>
          <div className={styles.blocks} aria-hidden="true">
            <span />
            <span />
          </div>
          <p className={styles.meta}>Mehendi colours. Loud music.</p>
        </div>
      );
    case 'wedding':
      return (
        <div className={styles.card}>
          <DateMark month="JAN" day="4" />
          <div className={styles.fine} />
          <p className={`${styles.serif} ${styles.names}`}>A &amp; K</p>
          <div className={styles.dot} aria-hidden="true" />
          <div className={styles.fine} />
          <p className={styles.meta}>Ivory hall. Six thirty.</p>
        </div>
      );
    case 'garden-brunch':
      return (
        <div className={styles.card}>
          <DateMark month="DEC" day="8" />
          <p className={`${styles.serif} ${styles.titleSm}`}>Brunch</p>
          <svg className={styles.leaf} viewBox="0 0 54 36" aria-hidden="true">
            <path
              d="M4 28c12-18 28-22 46-24-4 14-8 22-20 28-8 3-18 2-26-4z"
              fill="none"
              stroke="#151515"
              strokeWidth="1.5"
            />
            <path d="M10 26c8-6 16-10 28-14" fill="none" stroke="#8cffcb" strokeWidth="3" />
          </svg>
          <p className={styles.meta}>Garden table. Come hungry.</p>
        </div>
      );
    case 'beach-bonfire':
      return (
        <div className={`${styles.card} ${styles.ink} ${styles.grain}`}>
          <DateMark month="DEC" day="20" />
          <div className={styles.sun} aria-hidden="true" />
          <p className={`${styles.sans} ${styles.titleSm}`}>Bonfire</p>
          <p className={styles.meta}>Blankets on the sand. After sunset.</p>
        </div>
      );
    case 'meetup':
      return (
        <div className={styles.card}>
          <div className={styles.row}>
            <p className={styles.blueLabel}>FRIDAY</p>
            <DateMark month="DEC" day="6" />
          </div>
          <p className={`${styles.sans} ${styles.titleSm}`}>Plans</p>
          <p className={styles.meta}>First round is on the group. 7pm.</p>
        </div>
      );
    case 'graduation':
      return (
        <div className={styles.card}>
          <DateMark month="DEC" day="18" />
          <p className={`${styles.sans} ${styles.titleSm}`}>Game night</p>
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
          <p className={styles.meta}>Bring a game or just bring yourself.</p>
        </div>
      );
    case 'studio-loft':
      return (
        <div className={`${styles.card} ${styles.ink}`}>
          <DateMark month="DEC" day="11" />
          <p className={`${styles.sans} ${styles.title}`}>OPEN</p>
          <p className={styles.launch}>studio launch</p>
          <p className={styles.meta}>White walls. Lime light. 6pm.</p>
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
