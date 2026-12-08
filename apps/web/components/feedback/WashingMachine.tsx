/* From Uiverse.io by Shoh2008 - https://uiverse.io/Shoh2008/curvy-bulldog-27
   MIT License, Copyright (c) Shoh2008 (c0der) */
'use client';

import React from 'react';
import styles from './WashingMachine.module.css';
import { useAppTheme } from '@/lib/context/ThemeContext';

interface WashingMachineProps {
  paused?: boolean;
  label?: string;
}

export function WashingMachine({ paused = false, label }: WashingMachineProps) {
  const { tr } = useAppTheme();
  return (
    <div
      className="flex items-center justify-center py-4"
      role="status"
      aria-busy={!paused}
      aria-label={label ?? tr('Loading...', 'लोड हो रहा है...')}
    >
      <div className={`${styles.machine} ${paused ? styles.paused : ''}`} />
    </div>
  );
}
