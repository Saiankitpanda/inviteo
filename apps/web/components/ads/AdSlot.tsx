'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { adSlotIdForPath, ADSENSE_PUBLISHER_ID } from '@/lib/ads';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A single, policy-gated ad placement.
 *
 * Renders nothing unless:
 *  1. ad serving is enabled (`NEXT_PUBLIC_ADS_ENABLED=true`),
 *  2. the current route is an ad-eligible public content page, and
 *  3. an ad slot id is configured for that page.
 *
 * Never renders on dashboards, editors, invitations/RSVP, auth, forms or
 * legal pages — by construction, not by convention. The container is
 * clearly labelled "Advertisement" and reserves vertical space to avoid
 * layout shift.
 */
export function AdSlot({ className = '' }: { className?: string }) {
  const pathname = usePathname() || '';
  const slotId = adSlotIdForPath(pathname);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!slotId || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad serving must never break the page.
    }
  }, [slotId]);

  if (!slotId) return null;

  return (
    <div className={`mx-auto w-full max-w-4xl ${className}`} aria-label="Advertisement">
      <p className="text-center text-[10px] uppercase font-bold tracking-wider text-muted/80 mb-2">
        Advertisement
      </p>
      <ins
        className="adsbygoogle block min-h-[100px]"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_PUBLISHER_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
