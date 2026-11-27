'use client';

import React from 'react';
import { ChromaHalo } from '@/components/effects/ChromaHalo';

/**
 * Site-wide atmospheric background — soft ink/smoke that follows the cursor.
 * Fixed behind content; listens on the window so UI stays fully clickable.
 */
export function SiteAtmosphere() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <ChromaHalo
        mode="auto"
        backgroundColor="transparent"
        size={72}
        force={1.15}
        intensity={0.95}
        trail={1.1}
        drift={0.85}
        blur={10}
        opacity={0.9}
        quality="medium"
        autoplay
        autoplaySpeed={0.85}
        idleDelay={1.2}
        interactive
        className="h-full w-full min-h-screen"
      />
      {/* Gentle wash so content stays readable over the bloom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, color-mix(in oklab, var(--canvas) 55%, transparent), var(--canvas) 72%)',
        }}
      />
    </div>
  );
}
