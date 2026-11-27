'use client';

import dynamic from 'next/dynamic';

const SiteAtmosphere = dynamic(
  () => import('@/components/effects/SiteAtmosphere').then((m) => m.SiteAtmosphere),
  { ssr: false }
);

/** Client boundary so the root layout stays a Server Component. */
export function DeferredSiteAtmosphere() {
  return <SiteAtmosphere />;
}
