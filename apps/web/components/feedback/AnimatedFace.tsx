/* From Uiverse.io by preet_7613 - https://uiverse.io/preet_7613/new-cougar-63
   MIT License, Copyright (c) preet_7613 (Preet) */
'use client';

import React from 'react';
import styles from './AnimatedFace.module.css';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function AnimatedFace({ label }: { label?: string }) {
  const { tr } = useAppTheme();
  return (
    <svg
      viewBox="0 0 320 380"
      className={styles.face}
      role="img"
      aria-label={label ?? tr('Restricted invitation', 'प्रतिबंधित निमंत्रण')}
    >
      {/* Left Eye Group */}
      <g className={styles.eyeGroup}>
        <circle cx="95" cy="125" r="32" className={styles.stroke} />
        <circle cx="95" cy="125" r="10" className={styles.pupil} />
      </g>

      {/* Right Eye Group */}
      <g className={styles.eyeGroup}>
        <circle cx="225" cy="125" r="32" className={styles.stroke} />
        <circle cx="225" cy="125" r="10" className={styles.pupil} />
      </g>

      {/* Nose Rectangle */}
      <rect x="148" y="175" width="24" height="52" rx="12" className={styles.stroke} />

      {/* Split Mouth Paths */}
      <path d="M90 295 Q125 268 160 295" className={styles.stroke} />
      <path d="M160 295 Q195 322 230 295" className={styles.stroke} />
    </svg>
  );
}
