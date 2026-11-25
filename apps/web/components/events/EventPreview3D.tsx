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
  metaText?: string;
}

export function EventPreview3D({
  title,
  description,
  startAt,
  href,
  actionLabel = 'Open Event',
  accentColor = '#6d28d9',
  metaText,
}: EventPreview3DProps) {
  const parsed = startAt ? new Date(startAt) : null;
  const month = parsed && !isNaN(parsed.getTime())
    ? parsed.toLocaleString(undefined, { month: 'short' })
    : 'TBA';
  const day = parsed && !isNaN(parsed.getTime())
    ? String(parsed.getDate())
    : '--';

  return (
    <Link
      href={href}
      className={`block ${styles.parent}`}
      style={{ ['--card-accent' as string]: accentColor }}
    >
      <div className={styles.card}>
        <div className={styles.dateBox}>
          <span className={styles.month}>{month}</span>
          <span className={styles.day}>{day}</span>
        </div>
        <div className={styles.contentBox}>
          <span className={styles.title}>{title}</span>
          <p className={styles.content}>
            {description ? description.slice(0, 95) : metaText || 'Tap to view details and manage guests.'}
          </p>
          <span className={styles.action}>{actionLabel}</span>
        </div>
      </div>
    </Link>
  );
}
