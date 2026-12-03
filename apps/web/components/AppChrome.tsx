'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { GlassDock } from '@/components/navigation/GlassDock';

/**
 * Global app chrome (navbar, footer, dock).
 *
 * Public invitation pages (`/i/...`) render their own minimal, immersive
 * header instead of the full marketing/host navigation, so this chrome is
 * suppressed there. The invite page owns its full-bleed background, so its
 * <main> is rendered without the constrained marketing container.
 */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const isInvitePage = pathname.startsWith('/i/');
  const isLanding = pathname === '/';
  const workspace = pathname.startsWith('/app');

  if (isInvitePage) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 ${
          isLanding ? 'pb-0' : workspace ? 'pb-32 lg:pb-10 lg:pl-32' : 'pb-32'
        }`}
      >
        {children}
      </main>
      <Footer flush={isLanding} className={workspace ? 'lg:pl-28' : ''} />
      <GlassDock />
    </>
  );
}
