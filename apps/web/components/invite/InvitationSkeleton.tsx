'use client';

import React from 'react';
import styles from './inviteExperience.module.css';
import { useInviteLocale } from './useInviteLocale';

/**
 * Invitation-shaped loading skeleton.
 *
 * Approximates the shared 3D card's proportions (4:3 cover + content
 * block) so the real invitation can settle into the same slot without
 * a visible layout shift.
 */
export function InvitationSkeleton() {
  const { tr } = useInviteLocale();
  return (
    <div className={styles.skeletonPage} role="status" aria-label={tr('Loading your invitation', 'आपका निमंत्रण लोड हो रहा है')}>
      <div className={styles.skeletonTop}>
        <span className={`${styles.shimmer}`} style={{ width: 110, height: 28, borderRadius: 12 }} />
        <span className={`${styles.shimmer}`} style={{ width: 44, height: 44, borderRadius: 999 }} />
      </div>
      <div className={styles.skeletonCard}>
        <div className={`${styles.shimmer} ${styles.skeletonCover}`} style={{ borderRadius: 0 }} />
        <div className={styles.skeletonBody}>
          <span className={styles.shimmer} style={{ width: '58%', height: 22 }} />
          <span className={styles.shimmer} style={{ width: '86%', height: 14 }} />
          <span className={styles.shimmer} style={{ width: '72%', height: 14 }} />
          <span className={styles.shimmer} style={{ width: '44%', height: 14 }} />
        </div>
      </div>
      <div className={styles.skeletonBody} style={{ width: 'min(88vw, 420px)', margin: '20px auto 0', alignItems: 'center' }}>
        <span className={styles.shimmer} style={{ width: 180, height: 36, borderRadius: 999 }} />
      </div>
      <p className="sr-only">{tr('Loading your personal invitation…', 'आपका निजी निमंत्रण लोड हो रहा है…')}</p>
    </div>
  );
}
