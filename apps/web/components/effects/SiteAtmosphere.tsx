'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const ChromaHalo = dynamic(
  () => import('@/components/effects/ChromaHalo').then((m) => m.ChromaHalo),
  { ssr: false }
);

type HaloProfile = {
  quality: 'low' | 'medium';
  size: number;
  force: number;
  intensity: number;
  trail: number;
  blur: number;
  opacity: number;
  autoplay: boolean;
  autoplaySpeed: number;
  /** Skip canvas entirely on very constrained devices. */
  enabled: boolean;
};

function pickProfile(): HaloProfile {
  if (typeof window === 'undefined') {
    return {
      quality: 'low',
      size: 48,
      force: 0.9,
      intensity: 0.55,
      trail: 0.9,
      blur: 4,
      opacity: 0.55,
      autoplay: false,
      autoplaySpeed: 0.55,
      enabled: false,
    };
  }
  const saveData = Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  );
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency || 4;
  const narrow = window.matchMedia('(max-width: 640px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowMem = (typeof mem === 'number' && mem <= 4) || cores <= 4;

  if (reduced || saveData) {
    return {
      quality: 'low',
      size: 36,
      force: 0.6,
      intensity: 0.35,
      trail: 0.7,
      blur: 0,
      opacity: 0.35,
      autoplay: false,
      autoplaySpeed: 0.4,
      enabled: false,
    };
  }

  if (lowMem || narrow) {
    return {
      quality: 'low',
      size: 44,
      force: 0.85,
      intensity: 0.55,
      trail: 0.85,
      blur: 2,
      opacity: 0.55,
      autoplay: true,
      autoplaySpeed: 0.5,
      // Static wash only — canvas ink is too costly on ~4GB phones.
      enabled: false,
    };
  }

  return {
    quality: 'medium',
    size: 64,
    force: 1.05,
    intensity: 0.85,
    trail: 1.05,
    blur: 7,
    opacity: 0.82,
    autoplay: true,
    autoplaySpeed: 0.8,
    enabled: true,
  };
}

/**
 * Site-wide atmospheric background.
 * On ≤4GB / mobile: CSS wash only (instant). Canvas halo only on capable desktops.
 */
export function SiteAtmosphere() {
  const [profile, setProfile] = useState<HaloProfile | null>(null);

  useEffect(() => {
    let cancelled = false;
    const apply = () => {
      if (!cancelled) setProfile(pickProfile());
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const useIdle = typeof w.requestIdleCallback === 'function';
    // First paint must win — wait for idle (or 400ms max).
    const idleId = useIdle
      ? w.requestIdleCallback!(apply, { timeout: 400 })
      : window.setTimeout(apply, 80);
    const mqNarrow = window.matchMedia('(max-width: 640px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    mqNarrow.addEventListener?.('change', apply);
    mqReduced.addEventListener?.('change', apply);
    return () => {
      cancelled = true;
      if (useIdle) w.cancelIdleCallback?.(idleId);
      else window.clearTimeout(idleId);
      mqNarrow.removeEventListener?.('change', apply);
      mqReduced.removeEventListener?.('change', apply);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {profile?.enabled ? (
        <ChromaHalo
          mode="auto"
          backgroundColor="transparent"
          size={profile.size}
          force={profile.force}
          intensity={profile.intensity}
          trail={profile.trail}
          drift={0.7}
          blur={profile.blur}
          opacity={profile.opacity}
          quality={profile.quality}
          autoplay={profile.autoplay}
          autoplaySpeed={profile.autoplaySpeed}
          idleDelay={1.4}
          interactive
          className="h-full w-full min-h-screen"
        />
      ) : null}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 18% 0%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 52%), radial-gradient(ellipse at 88% 12%, color-mix(in oklab, #9a6b2f 14%, transparent), transparent 48%), radial-gradient(ellipse at 50% 100%, color-mix(in oklab, var(--canvas) 70%, transparent), var(--canvas) 78%)',
        }}
      />
    </div>
  );
}
