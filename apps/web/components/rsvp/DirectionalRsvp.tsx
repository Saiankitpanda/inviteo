/*
 * From Uiverse.io by GreyD097 - https://uiverse.io/GreyD097/great-rat-93
 * MIT License, Copyright (c) GreyD097
 */
'use client';

import React, { useState } from 'react';
import styles from './DirectionalRsvp.module.css';
import { useInviteLocale } from '@/components/invite/useInviteLocale';

export type RsvpChoice = 'going' | 'maybe' | 'declined';
type Direction = 'up' | 'left' | 'right' | 'down' | null;

interface DirectionalRsvpProps {
  value: RsvpChoice | null;
  onChange: (choice: RsvpChoice) => void;
  onConfirm: (choice: RsvpChoice) => void | Promise<void>;
  loading?: boolean;
  error?: string | null;
  isEditing?: boolean;
  accentColor?: string;
}

const CHOICE_TO_DIR: Record<RsvpChoice, Exclude<Direction, null>> = {
  going: 'up',
  declined: 'left',
  maybe: 'right',
};

const CHOICE_LABELS: Record<RsvpChoice, [string, string]> = {
  going: ['GOING', 'आ रहे हैं'],
  declined: ['NOT GOING', 'नहीं आएंगे'],
  maybe: ['MAYBE', 'शायद'],
};

export function DirectionalRsvp({
  value,
  onChange,
  onConfirm,
  loading = false,
  error = null,
  isEditing = false,
  accentColor,
}: DirectionalRsvpProps) {
  const { tr } = useInviteLocale();
  const [hoverDir, setHoverDir] = useState<Direction>(null);

  const selectedDir: Direction = value ? CHOICE_TO_DIR[value] : null;
  const activeTiltDir: Direction = hoverDir || selectedDir;

  const tiltClass =
    activeTiltDir === 'up'
      ? styles.tiltUp
      : activeTiltDir === 'down'
        ? styles.tiltDown
        : activeTiltDir === 'left'
          ? styles.tiltLeft
          : activeTiltDir === 'right'
            ? styles.tiltRight
            : '';

  const handleSelect = (choice: RsvpChoice) => {
    if (loading) return;
    onChange(choice);
  };

  const handleConfirmClick = () => {
    if (loading || !value) return;
    onConfirm(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (loading) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleSelect('going');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelect('declined');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelect('maybe');
    } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
      if (value) {
        e.preventDefault();
        handleConfirmClick();
      }
    }
  };

  return (
    <div
      className={styles.wrapper}
      style={accentColor ? ({ '--rsvp-theme-accent': accentColor } as React.CSSProperties) : undefined}
      onKeyDown={handleKeyDown}
      role="group"
      aria-label={tr('Directional RSVP controller', 'RSVP दिशा-नियंत्रक')}
    >
      <div className={styles.stage}>
        {/* UP: GOING */}
        <button
          type="button"
          className={`${styles.labelBtn} ${styles.posUp} ${value === 'going' ? styles.labelBtnActive : ''}`}
          aria-pressed={value === 'going'}
          disabled={loading}
          onMouseEnter={() => setHoverDir('up')}
          onMouseLeave={() => setHoverDir(null)}
          onClick={() => handleSelect('going')}
        >
          {tr('Going', 'आ रहे हैं')}
        </button>

        {/* LEFT: NOT_GOING (declined) */}
        <button
          type="button"
          className={`${styles.labelBtn} ${styles.posLeft} ${value === 'declined' ? styles.labelBtnActive : ''}`}
          aria-pressed={value === 'declined'}
          disabled={loading}
          onMouseEnter={() => setHoverDir('left')}
          onMouseLeave={() => setHoverDir(null)}
          onClick={() => handleSelect('declined')}
        >
          {tr('Not Going', 'नहीं आ पाएंगे')}
        </button>

        {/* 200px Circular Metallic Enclosure */}
        <div className={styles.enclosure}>
          {/* 155px Recessed Handle */}
          <div className={styles.recess}>
            {/* UP Arrow */}
            <button
              type="button"
              aria-label={tr('Select Going', 'आ रहे हैं चुनें')}
              disabled={loading}
              className={`${styles.arrowSlot} ${styles.arrowUp} ${
                value === 'going' || hoverDir === 'up' ? styles.arrowLit : ''
              }`}
              onMouseEnter={() => setHoverDir('up')}
              onMouseLeave={() => setHoverDir(null)}
              onClick={() => handleSelect('going')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 4l-8 10h16z" />
              </svg>
            </button>

            {/* LEFT Arrow */}
            <button
              type="button"
              aria-label={tr('Select Not Going', 'नहीं आ पाएंगे चुनें')}
              disabled={loading}
              className={`${styles.arrowSlot} ${styles.arrowLeft} ${
                value === 'declined' || hoverDir === 'left' ? styles.arrowLit : ''
              }`}
              onMouseEnter={() => setHoverDir('left')}
              onMouseLeave={() => setHoverDir(null)}
              onClick={() => handleSelect('declined')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M4 12l10-8v16z" />
              </svg>
            </button>

            {/* RIGHT Arrow */}
            <button
              type="button"
              aria-label={tr('Select Maybe', 'शायद चुनें')}
              disabled={loading}
              className={`${styles.arrowSlot} ${styles.arrowRight} ${
                value === 'maybe' || hoverDir === 'right' ? styles.arrowLit : ''
              }`}
              onMouseEnter={() => setHoverDir('right')}
              onMouseLeave={() => setHoverDir(null)}
              onClick={() => handleSelect('maybe')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20 12l-10-8v16z" />
              </svg>
            </button>

            {/* DOWN Arrow (Confirm RSVP) */}
            <button
              type="button"
              aria-label={tr('Confirm RSVP', 'RSVP की पुष्टि करें')}
              disabled={loading || !value}
              className={`${styles.arrowSlot} ${styles.arrowDown} ${
                hoverDir === 'down' && value ? styles.arrowLit : ''
              }`}
              onMouseEnter={() => setHoverDir('down')}
              onMouseLeave={() => setHoverDir(null)}
              onClick={handleConfirmClick}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 20l8-10H4z" />
              </svg>
            </button>

            {/* 102px Mechanical Button */}
            <div className={`${styles.mechanicalBtn} ${tiltClass}`}>
              {/* 85px Inner Surface */}
              <div className={styles.innerSurface}>
                <span className={`${styles.dot} ${styles.dotTop}`} aria-hidden="true" />
                <span className={`${styles.dot} ${styles.dotBottom}`} aria-hidden="true" />
                <span className={`${styles.dot} ${styles.dotLeft}`} aria-hidden="true" />
                <span className={`${styles.dot} ${styles.dotRight}`} aria-hidden="true" />

                <span className={`${styles.centerReadout} ${value ? styles.centerReadoutLit : ''}`}>
                  {loading
                    ? tr('SAVING...', 'सहेजा जा रहा है...')
                    : value
                      ? tr(CHOICE_LABELS[value][0], CHOICE_LABELS[value][1])
                      : tr('CHOOSE', 'चुनें')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: MAYBE */}
        <button
          type="button"
          className={`${styles.labelBtn} ${styles.posRight} ${value === 'maybe' ? styles.labelBtnActive : ''}`}
          aria-pressed={value === 'maybe'}
          disabled={loading}
          onMouseEnter={() => setHoverDir('right')}
          onMouseLeave={() => setHoverDir(null)}
          onClick={() => handleSelect('maybe')}
        >
          {tr('Maybe', 'शायद')}
        </button>

        {/* DOWN: CONFIRM RSVP */}
        <button
          type="button"
          className={`${styles.labelBtn} ${styles.posDown} ${value ? styles.labelBtnConfirmReady : ''}`}
          disabled={loading || !value}
          onMouseEnter={() => setHoverDir('down')}
          onMouseLeave={() => setHoverDir(null)}
          onClick={handleConfirmClick}
        >
          {loading
            ? tr('Saving...', 'सहेजा जा रहा है...')
            : isEditing
              ? tr('Update RSVP', 'RSVP बदलें')
              : tr('Confirm RSVP', 'RSVP की पुष्टि करें')}
        </button>
      </div>

      {!value && (
        <p className="text-xs text-muted text-center">
          {tr(
            'Tap Up (Going), Left (Not Going), or Right (Maybe), then Down to confirm.',
            'ऊपर (आ रहे हैं), बाएं (नहीं आ पाएंगे) या दाएं (शायद) टैप करें, फिर पुष्टि के लिए नीचे टैप करें।'
          )}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-500 text-center">
          {error} — {tr('Tap Confirm RSVP to retry.', 'दोबारा कोशिश करने के लिए RSVP की पुष्टि करें पर टैप करें।')}
        </p>
      )}
    </div>
  );
}
