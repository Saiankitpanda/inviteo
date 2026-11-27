/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/tricky-lionfish-78
   MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */
'use client';

import React from 'react';
import Link from 'next/link';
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
  /** Marketing feature variant: use a numbered step badge instead of an event date. */
  featureStep?: number;
  /** Optional custom 2-line corner badge (e.g. "THEME" / "01"). */
  badgeTop?: string;
  badgeBottom?: string;
  /** Optional click handler when used as an interactive selector (e.g. /sample). */
  onSelect?: () => void;
  selected?: boolean;
  /** Opt-in image-led homepage preview. */
  editorial?: boolean;
  coverPath?: string;
}

export function EventPreview3D({
  title,
  description,
  startAt,
  href,
  actionLabel = 'Open Event',
  accentColor = '#6d28d9',
  textColor = '#ffffff',
  hostName,
  metaText,
  featureStep,
  badgeTop,
  badgeBottom,
  onSelect,
  selected,
  editorial = false,
  coverPath,
}: EventPreview3DProps) {
  const isFeature = featureStep !== undefined;
  const parsed = startAt ? new Date(startAt) : null;
  const month =
    parsed && !isNaN(parsed.getTime())
      ? parsed.toLocaleString(undefined, { month: 'short' })
      : 'TBA';
  const day =
    parsed && !isNaN(parsed.getTime()) ? String(parsed.getDate()) : '--';
  const cornerTop = badgeTop ?? (isFeature ? 'STEP' : month);
  const cornerBottom =
    badgeBottom ?? (isFeature ? String(featureStep).padStart(2, '0') : day);

  return (
    <div
      className={[styles.previewShell, isFeature && styles.featureShell, editorial && styles.editorialShell].filter(Boolean).join(' ')}
      style={
        {
          '--event-card-bg': accentColor,
          '--event-card-fg': textColor,
        } as React.CSSProperties
      }
    >
      <div className={[styles.previewCard, isFeature && styles.featureCard, editorial && styles.editorialCard].filter(Boolean).join(' ')}>
        {editorial && coverPath && <div className={styles.editorialCover} style={{ backgroundImage: `url("${coverPath}")` }} aria-hidden="true" />}
        <div className={styles.previewDate} aria-hidden="true">
          <span className={styles.month}>{cornerTop}</span>
          <span className={styles.day}>{cornerBottom}</span>
        </div>
        <div className={styles.previewContent}>
          {isFeature ? (
            <h3 className={styles.previewTitle}>{featureStep}. {title}</h3>
          ) : (
            <span className={styles.previewTitle}>{title || 'Untitled Event'}</span>
          )}
          <p className={styles.previewDescription}>
            {description || metaText || 'Tap to view event details and RSVP.'}
          </p>
          {hostName && <p className={styles.previewMeta}>By {hostName}</p>}
          {onSelect ? (
            <button
              type="button"
              onClick={onSelect}
              aria-pressed={selected}
              className={styles.previewAction}
              aria-label={`${actionLabel}: ${title}`}
            >
              {actionLabel}
            </button>
          ) : (
            <Link href={href} className={styles.previewAction} aria-label={`${actionLabel}: ${title}`}>
              {actionLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
