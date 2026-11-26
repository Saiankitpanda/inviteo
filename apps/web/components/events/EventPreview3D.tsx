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
}: EventPreview3DProps) {
  const isFeature = featureStep !== undefined;
  const parsed = startAt ? new Date(startAt) : null;
  const month =
    parsed && !isNaN(parsed.getTime())
      ? parsed.toLocaleString(undefined, { month: 'short' })
      : 'TBA';
  const day =
    parsed && !isNaN(parsed.getTime()) ? String(parsed.getDate()) : '--';

  return (
    <div
      className={isFeature ? `${styles.previewShell} ${styles.featureShell}` : styles.previewShell}
      style={
        {
          '--event-card-bg': accentColor,
          '--event-card-fg': textColor,
        } as React.CSSProperties
      }
    >
      <div className={isFeature ? `${styles.previewCard} ${styles.featureCard}` : styles.previewCard}>
        <div className={styles.previewDate} aria-hidden="true">
          <span className={styles.month}>{isFeature ? 'STEP' : month}</span>
          <span className={styles.day}>{isFeature ? String(featureStep).padStart(2, '0') : day}</span>
        </div>
        <div className={styles.previewContent}>
          {isFeature ? (
            <h3 className={styles.previewTitle}>{featureStep}. {title}</h3>
          ) : (
            <span className={styles.previewTitle} title={title}>{title || 'Untitled Event'}</span>
          )}
          <p className={styles.previewDescription}>
            {description || metaText || 'Tap to view event details and RSVP.'}
          </p>
          {hostName && <p className={styles.previewMeta}>By {hostName}</p>}
          <Link href={href} className={styles.previewAction} aria-label={`${actionLabel}: ${title}`}>
            {actionLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
