'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Link from 'next/link';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import styles from './InvitationPreviewDialog.module.css';

export type InvitationPreviewData = {
  title: string;
  description?: string;
  startAt?: string;
  href: string;
  actionLabel?: string;
  accentColor?: string;
  textColor?: string;
  hostName?: string;
  metaText?: string;
  featureStep?: number;
  badgeTop?: string;
  badgeBottom?: string;
};

type InvitationPreviewDialogProps = {
  open: boolean;
  onClose: () => void;
  invitation: InvitationPreviewData | null;
  /** When false, hide the secondary “open sample” link (demo-only preview). */
  showOpenLink?: boolean;
};

export function InvitationPreviewDialog({
  open,
  onClose,
  invitation,
  showOpenLink = true,
}: InvitationPreviewDialogProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => closeRef.current?.focus(), 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      restoreFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!mounted || !open || !invitation) return null;

  return createPortal(
    <div
      className={styles.overlay}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <button
          ref={closeRef}
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close invitation preview"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <h2 id={titleId} className="sr-only">
          {invitation.title} preview
        </h2>

        <div className={styles.inviteFrame}>
          <EventPreview3D
            {...invitation}
            size="dialog"
            href={invitation.href}
            actionLabel={invitation.actionLabel || 'View details'}
            onSelect={undefined}
          />
        </div>

        {showOpenLink && (
          <div className={styles.footer}>
            <Link href={invitation.href} className={styles.openLink} onClick={onClose}>
              Open sample event
            </Link>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
