'use client';

import React from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { ADSENSE_PUBLISHER_ID, isAdLoaderEligiblePath } from '@/lib/ads';

/**
 * Injects the adsbygoogle serving script ONLY on ad-eligible public paths and
 * only while serving is enabled. Site verification stays site-wide via the
 * `<meta name="google-adsense-account">` tag in the root layout; this loader
 * is pure ad-serving behavior and never runs on invitations, RSVP flows,
 * dashboards, auth, editors, contact forms or legal pages.
 */
export function AdSenseLoader() {
  const pathname = usePathname() || '';
  if (!isAdLoaderEligiblePath(pathname)) return null;

  return (
    <Script
      async
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`}
      crossOrigin="anonymous"
    />
  );
}
