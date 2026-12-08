'use client';

import React from 'react';
import { Check } from 'lucide-react';
import type { RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import styles from './inviteExperience.module.css';
import { useInviteLocale } from './useInviteLocale';

const CHOICE_LABELS: Record<RsvpChoice, [string, string]> = {
  going: ['Going', 'आ रहे हैं'],
  maybe: ['Maybe', 'शायद'],
  declined: ['Not Going', 'नहीं आ पाएंगे'],
};

export interface RsvpBarStatus {
  status: RsvpChoice;
  displayName: string;
}

interface InviteRsvpBarProps {
  value: RsvpChoice | null;
  confirmed: RsvpBarStatus | null;
  submitting: boolean;
  disabled?: boolean;
  onSelect: (choice: RsvpChoice) => void;
  /** Opens the full RSVP panel (scrolls to it). */
  onOpenPanel: () => void;
}

/**
 * Persistent bottom RSVP action area for the public invitation.
 *
 * Three-state (Going / Maybe / Not Going) with the same state model as the
 * DirectionalRsvp dial in the RSVP panel; the Confirm button brings the
 * guest to that panel so there is exactly one submission path. Never
 * preselects a response — value starts null.
 */
export function InviteRsvpBar({
  value,
  confirmed,
  submitting,
  disabled = false,
  onSelect,
  onOpenPanel,
}: InviteRsvpBarProps) {
  const { tr } = useInviteLocale();
  if (confirmed) {
    return (
      <div className={styles.rsvpBar} role="region" aria-label={tr('Your RSVP', 'आपका RSVP')}>
        <div className={styles.rsvpBarInner}>
          <div className={styles.rsvpBarStatus}>
            <Check aria-hidden="true" width={16} height={16} />
            <span>
              {confirmed.status === 'going'
                ? `${tr('Going', 'आ रहे हैं')}${confirmed.displayName ? ` · ${confirmed.displayName}` : ''}`
                : confirmed.status === 'maybe'
                  ? `${tr('Maybe', 'शायद')}${confirmed.displayName ? ` · ${confirmed.displayName}` : ''}`
                  : tr('Not going', 'नहीं आ पाएंगे')}
            </span>
          </div>
          <button type="button" className={styles.rsvpConfirm} onClick={onOpenPanel} disabled={disabled}>
            {tr('Change', 'बदलें')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.rsvpBar} role="region" aria-label={tr('RSVP options', 'RSVP विकल्प')}>
      <div className={styles.rsvpBarInner}>
        {(['going', 'maybe', 'declined'] as const).map((choice) => {
          const active = value === choice;
          return (
            <button
              key={choice}
              type="button"
              data-choice={choice}
              className={`${styles.rsvpChoice} ${active ? styles.rsvpChoiceActive : ''}`}
              aria-pressed={active}
              disabled={disabled || submitting}
              onClick={() => onSelect(choice)}
            >
              {tr(CHOICE_LABELS[choice][0], CHOICE_LABELS[choice][1])}
            </button>
          );
        })}
        <button
          type="button"
          className={styles.rsvpConfirm}
          onClick={onOpenPanel}
          disabled={disabled || submitting}
          aria-label={tr('Open RSVP panel to confirm your response', 'अपना जवाब पक्का करने के लिए RSVP पैनल खोलें')}
        >
          {submitting ? tr('Saving…', 'सहेजा जा रहा है…') : value ? tr('Confirm', 'पुष्टि करें') : 'RSVP'}
        </button>
      </div>
    </div>
  );
}
