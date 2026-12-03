/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/tricky-lionfish-78
   MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */
'use client';

import React from 'react';
import Link from 'next/link';
import { EmojiWallpaper } from '@/components/EmojiWallpaper';
import { badgeMonth, badgeDay, localizeMonthBadge } from '@/lib/dates';
import { inkOnPastel, toPastel } from '@/lib/pastel';
import { useAppTheme } from '@/lib/context/ThemeContext';
import styles from './EventPreview3D.module.css';

interface EventPreview3DProps {
  title: string;
  description?: string;
  startAt?: string;
  href: string;
  actionLabel?: string;
  accentColor?: string;
  textColor?: string;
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
  textColor = '#ffffff',
  hostName,
  metaText,
  coverImage,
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
  const [imgFailed, setImgFailed] = React.useState(false);
  const effectiveCover = coverImage && !imgFailed ? coverImage : undefined;
  const isFeature = featureStep !== undefined;
  const fill = toPastel(accentColor);
  const ink = inkOnPastel(fill);
  const inkText = ink.replace(/\s/g, '').toLowerCase() === '#151515';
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
          '--event-card-fg': textColor && textColor.toLowerCase() !== '#ffffff' ? textColor : ink,
          ...(inkText
            ? { '--event-card-badge': '#151515', '--event-card-badge-border': '#151515' }
            : {}),
        } as React.CSSProperties
      }
    >
      <div
        className={isFeature ? `${styles.previewCard} ${styles.featureCard}` : styles.previewCard}
        data-has-cover={effectiveCover ? 'true' : undefined}
      >
        <div className={styles.surface} aria-hidden="true">
          <div className={styles.topBar} />
          <div className={`${styles.orbLayer} motion-reduce:hidden`}>
            <span
              className={styles.orb}
              style={{
                backgroundColor: fill,
                width: 70,
                height: 70,
                top: -20,
                right: -15,
              }}
            />
            <span
              className={styles.orb}
              style={{
                backgroundColor: fill,
                width: 90,
                height: 90,
                bottom: -25,
                left: -20,
              }}
            />
          </div>
          {effectiveCover && (
            <div className={styles.coverPlane}>
              <img src={effectiveCover} alt="" onError={() => setImgFailed(true)} />
            </div>
          )}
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
