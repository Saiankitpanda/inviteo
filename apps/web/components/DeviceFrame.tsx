'use client';

import React from 'react';
import styles from './DeviceFrame.module.css';

type DeviceFrameProps = {
  children: React.ReactNode;
  className?: string;
  /** Decorative only — children should not nest another interactive app chrome. */
  label?: string;
};

/**
 * Presentation phone bezel. Renders real React children on the “screen”.
 * Do not wrap the live mobile app shell in this — marketing/demo only.
 */
export function DeviceFrame({ children, className, label = 'Device preview' }: DeviceFrameProps) {
  return (
    <div className={[styles.frame, className].filter(Boolean).join(' ')} aria-label={label} role="img">
      <div className={styles.bezel} aria-hidden="true">
        <span className={styles.sensor} />
        <span className={styles.sideBtn} />
      </div>
      <div className={styles.screen}>{children}</div>
    </div>
  );
}
