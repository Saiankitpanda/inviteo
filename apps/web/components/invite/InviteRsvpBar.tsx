'use client';

import React from 'react';
import { Check } from 'lucide-react';
import type { RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import styles from './inviteExperience.module.css';

const CHOICE_LABELS: Record<RsvpChoice, string> = {
  going: 'Going',
  maybe: 'Maybe',
  declined: 'Not Going',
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
  if (confirmed) {
    return (
      <div className={styles.rsvpBar} role="region" aria-label="Your RSVP">
        <div className={styles.rsvpBarInner}>
          <div className={styles.rsvpBarStatus}>
            <Check aria-hidden="true" width={16} height={16} />
            <span>
              {confirmed.status === 'going'
                ? `Going${confirmed.displayName ? ` · ${confirmed.displayName}` : ''}`
                : confirmed.status === 'maybe'
                  ? `Maybe${confirmed.displayName ? ` · ${confirmed.displayName}` : ''}`
                  : 'Not going'}
            </span>
          </div>
          <button type="button" className={styles.rsvpConfirm} onClick={onOpenPanel} disabled={disabled}>
            Change
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.rsvpBar} role="region" aria-label="RSVP options">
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
              {CHOICE_LABELS[choice]}
            </button>
          );
        })}
        <button
          type="button"
          className={styles.rsvpConfirm}
          onClick={onOpenPanel}
          disabled={disabled || submitting}
          aria-label="Open RSVP panel to confirm your response"
        >
          {submitting ? 'Saving…' : value ? 'Confirm' : 'RSVP'}
        </button>
      </div>
    </div>
  );
}
