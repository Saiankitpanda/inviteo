/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/tricky-lionfish-78
   MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */
'use client';

import React from 'react';
import Link from 'next/link';
import { EmojiWallpaper } from '@/components/EmojiWallpaper';
import { badgeMonth, badgeDay, localizeMonthBadge } from '@/lib/dates';
import { previewCardColors } from '@/lib/pastel';
import type { BackgroundEffectId } from '@/lib/themes';
import { useAppTheme } from '@/lib/context/ThemeContext';
import styles from './EventPreview3D.module.css';

/** Effects offered on the create-invite background list. */
const BAR_EFFECTS = ['starfield', 'orbs', 'gingham', 'stripes', 'confetti', 'hearts', 'balloons'] as const;

function SparkleMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#fff" strokeWidth="6" />
      <path d="M38 50q12 -3 12 -12q3 12 12 12q-12 3 -12 12q-3 -12 -12 -12" fill="#fff" />
    </svg>
  );
}

function HeartMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#fff"
        d="M12 21s-6.7-4.35-9.33-8.2C.55 10.1 1.15 6.4 4.2 5.05 6.35 4.1 8.5 4.75 12 8.1c3.5-3.35 5.65-4 7.8-3.05 3.05 1.35 3.65 5.05 1.53 7.75C18.7 16.65 12 21 12 21z"
      />
    </svg>
  );
}

export function PreviewTopBar({ effect }: { effect?: string }) {
  const id = effect && (BAR_EFFECTS as readonly string[]).includes(effect) ? effect : 'none';
  return (
    <div className={styles.topBar} data-effect={id}>
      {id === 'starfield' && (
        <span className={styles.barMarks}>
          {Array.from({ length: 4 }, (_, i) => <SparkleMark key={i} />)}
        </span>
      )}
      {id === 'orbs' && (
        <span className={`${styles.barMarks} ${styles.barGlow}`}>
          <i /><i /><i />
        </span>
      )}
      {id === 'confetti' && (
        <span className={`${styles.barMarks} ${styles.barConfetti}`}>
          {Array.from({ length: 8 }, (_, i) => <i key={i} />)}
        </span>
      )}
      {id === 'hearts' && (
        <span className={styles.barMarks}>
          {Array.from({ length: 4 }, (_, i) => <HeartMark key={i} />)}
        </span>
      )}
      {id === 'balloons' && (
        <span className={styles.barMarks}>
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className={styles.barBalloon}><b /><s /></span>
          ))}
        </span>
      )}
    </div>
  );
}

interface EventPreview3DProps {
  title: string;
  description?: string;
  startAt?: string;
  href: string;
  actionLabel?: string;
  accentColor?: string;
  /** Theme badge colour, used when the accent itself turns the card gray. */
  badgeColor?: string;
  textColor?: string;
  /** White pattern drawn on the solid top bar. Comes from the invite background effects. */
  effect?: BackgroundEffectId | '';
  hostName?: string;
  metaText?: string;
  /** Optional cover image used as the 3D card surface texture. */
  coverImage?: string;
  /** Marketing feature variant: use a numbered step badge instead of an event date. */
  featureStep?: number;
  /** Optional custom 2-line corner badge (e.g. "THEME" / "01"). */
  badgeTop?: string;
  badgeBottom?: string;
  /** Optional click handler when used as an interactive selector (e.g. /sample). */
  onSelect?: () => void;
  selected?: boolean;
  /** Optional scattered emojis for Apple-style 3D card background. */
  emojis?: string[];
  /** Explicit IANA zone for the corner date badge (defaults to UTC). */
  timeZone?: string;
  /** Phone list card: use the full column instead of the tiny two-up size. */
  wide?: boolean;
}

export function EventPreview3D({
  title,
  description,
  startAt,
  href,
  actionLabel,
  accentColor = '#151515',
  badgeColor,
  textColor = '#ffffff',
  effect = 'none',
  hostName,
  metaText,
  featureStep,
  badgeTop,
  badgeBottom,
  onSelect,
  selected,
  emojis,
  /** Explicit IANA zone for the corner date badge (defaults to UTC). */
  timeZone,
  wide = false,
}: EventPreview3DProps) {
  const { tr, locale } = useAppTheme();
  const resolvedActionLabel = actionLabel ?? tr('Open Event', 'इवेंट खोलें');
  const isFeature = featureStep !== undefined;
  const barEffect = effect || 'none';
  const { fill, fg } = previewCardColors(accentColor, { text: textColor, badge: badgeColor });
  const month = badgeTop ?? (isFeature ? tr('STEP', 'स्टेप') : localizeMonthBadge(badgeMonth(startAt, timeZone), locale) ?? tr('TBA', 'तय नहीं'));
  const day = badgeBottom ?? (isFeature ? String(featureStep).padStart(2, '0') : badgeDay(startAt, timeZone) ?? '--');

  return (
    <div
      className={
        isFeature
          ? `${styles.previewShell} ${styles.featureShell}`
          : wide
            ? `${styles.previewShell} ${styles.wideShell}`
            : styles.previewShell
      }
      style={
        {
          '--event-card-bg': fill,
          '--event-card-fg': fg,
        } as React.CSSProperties
      }
    >
      <div
        className={isFeature ? `${styles.previewCard} ${styles.featureCard}` : styles.previewCard}
      >
        <div className={styles.surface} aria-hidden="true">
          <PreviewTopBar effect={barEffect} />
          {emojis && emojis.length > 0 && <EmojiWallpaper emojis={emojis} variant="card3d" />}
        </div>
        <div className={styles.previewDate} aria-hidden="true">
          <span className={styles.month}>{month}</span>
          <span className={styles.day}>{day}</span>
        </div>
        <div className={styles.previewContent}>
          {isFeature ? (
            <h3 className={styles.previewTitle}>
              {featureStep}. {title}
            </h3>
          ) : (
            <span className={styles.previewTitle}>{title || tr('Untitled Event', 'बिना शीर्षक का इवेंट')}</span>
          )}
          <p className={styles.previewDescription}>
            {description || metaText || tr('Tap to view event details and RSVP.', 'इवेंट की जानकारी देखने और RSVP करने के लिए टैप करें।')}
          </p>
          {hostName && <p className={styles.previewMeta}>{tr('By', 'होस्ट:')} {hostName}</p>}
          {onSelect ? (
            <button
              type="button"
              onClick={onSelect}
              aria-pressed={selected}
              className={styles.previewAction}
              aria-label={`${resolvedActionLabel}: ${title}`}
            >
              {resolvedActionLabel}
            </button>
          ) : (
            <Link
              href={href}
              className={styles.previewAction}
              aria-label={`${resolvedActionLabel}: ${title}`}
            >
              {resolvedActionLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
