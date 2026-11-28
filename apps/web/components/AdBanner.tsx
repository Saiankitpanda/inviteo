'use client';

import React from 'react';

interface AdBannerProps {
  slotId?: string;
  format?: 'banner' | 'rectangle' | 'horizontal';
  className?: string;
}

export function AdBanner({ slotId = 'default-ad-slot', format = 'horizontal', className = '' }: AdBannerProps) {
  // If ads are disabled in development or client has not provided an Ad unit ID,
  // we render a clean, non-intrusive placeholder styled to match inviteo's glassmorphism.
  const adClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || process.env.NEXT_PUBLIC_ADMOB_APP_ID;
  if (!adClient) return null;

  return (
    <div
      className={`rounded-2xl border border-dashed border-border/80 bg-black/5 dark:bg-white/5 p-4 text-center my-6 transition-all ${className}`}
    >
      <div className="flex flex-col items-center justify-center space-y-1">
        <span className="text-[10px] uppercase font-bold tracking-wider text-muted/70">
          Sponsored Announcement
        </span>
        <p className="text-xs text-muted max-w-md">
          {adClient ? (
            <span className="font-mono text-[11px]">Ad Unit: {slotId} ({format})</span>
          ) : (
            'Curated venue, catering, and celebration recommendations for your upcoming events.'
          )}
        </p>
      </div>
    </div>
  );
}
