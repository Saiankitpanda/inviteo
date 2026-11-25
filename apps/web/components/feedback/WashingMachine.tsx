/* From Uiverse.io by Shoh2008 - https://uiverse.io/Shoh2008/curvy-bulldog-27
   MIT License, Copyright (c) Shoh2008 (c0der) */
'use client';

import React from 'react';
import styles from './WashingMachine.module.css';

interface WashingMachineProps {
  paused?: boolean;
  label?: string;
}

export function WashingMachine({ paused = false, label = 'Loading...' }: WashingMachineProps) {
  return (
    <div
      className="flex items-center justify-center py-4"
      role="status"
      aria-busy={!paused}
      aria-label={label}
    >
      <div className={`${styles.machine} ${paused ? styles.paused : ''}`} />
    </div>
  );
}
