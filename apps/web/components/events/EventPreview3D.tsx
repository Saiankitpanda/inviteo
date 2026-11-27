/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/tricky-lionfish-78
   MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */
'use client';

import React from 'react';
import Link from 'next/link';
import { Maximize2 } from 'lucide-react';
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
  /**
   * `inline` = compact gallery/demo card (default).
   * `dialog` = larger readable preview — same 3D layers, enlarged shell only.
   * `chat` = compact card sized for the iMessage demo thread.
   */
  size?: 'inline' | 'dialog' | 'chat';
  /** Make the whole card open a preview (Enter/Space supported). */
  enlargeable?: boolean;
  onEnlarge?: () => void;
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
  size = 'inline',
  enlargeable = false,
  onEnlarge,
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

  const shellClass = [
    styles.previewShell,
    isFeature ? styles.featureShell : '',
    size === 'dialog' ? styles.dialogShell : '',
    size === 'chat' ? styles.chatShell : '',
    enlargeable ? styles.enlargeable : '',
  ]
    .filter(Boolean)
    .join(' ');

  const openPreview = () => {
    onEnlarge?.();
  };

  return (
    <div
      className={shellClass}
      style={
        {
          '--event-card-bg': accentColor,
          '--event-card-fg': textColor,
        } as React.CSSProperties
      }
    >
      {enlargeable && (
        <button
          type="button"
          className={styles.expandBtn}
          onClick={openPreview}
          aria-label={`Preview invitation: ${title}`}
        >
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
          <span className={styles.expandLabel}>Preview invitation</span>
        </button>
      )}
      <div
        className={
          isFeature
            ? `${styles.previewCard} ${styles.featureCard}`
            : size === 'dialog'
              ? `${styles.previewCard} ${styles.dialogCard}`
              : styles.previewCard
        }
        role={enlargeable ? 'button' : undefined}
        tabIndex={enlargeable ? 0 : undefined}
        aria-label={enlargeable ? `Preview invitation: ${title}` : undefined}
        onClick={
          enlargeable
            ? (e) => {
                if ((e.target as HTMLElement).closest(`.${styles.expandBtn}, a, button`)) return;
                openPreview();
              }
            : undefined
        }
        onKeyDown={
          enlargeable
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openPreview();
                }
              }
            : undefined
        }
      >
        <div className={styles.previewDate} aria-hidden="true">
          <span className={styles.month}>{cornerTop}</span>
          <span className={styles.day}>{cornerBottom}</span>
        </div>
        <div className={styles.previewContent}>
          {isFeature ? (
            <h3 className={styles.previewTitle}>
              {featureStep}. {title}
            </h3>
          ) : (
            <span className={styles.previewTitle}>{title || 'Untitled Event'}</span>
          )}
          <p className={styles.previewDescription}>
            {description || metaText || 'Tap to view event details and RSVP.'}
          </p>
          {hostName && <p className={styles.previewMeta}>By {hostName}</p>}
          {enlargeable ? (
            <button
              type="button"
              onClick={openPreview}
              aria-pressed={selected}
              className={styles.previewAction}
              aria-label={`${actionLabel}: ${title}`}
            >
              {actionLabel}
            </button>
          ) : onSelect ? (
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
