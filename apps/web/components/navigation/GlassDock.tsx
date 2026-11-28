/* From Uiverse.io by mymiamo - https://uiverse.io/mymiamo/yellow-rattlesnake-26
   MIT License, Copyright (c) mymiamo (Eray Durupınar) */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, CalendarDays, PlusCircle, LayoutGrid, Palette, User } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import styles from './GlassDock.module.css';

export function GlassDock() {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { user, signInWithGoogle } = useAuth();
  const { dict } = useAppTheme();
  const [signingIn, setSigningIn] = useState(false);

  // Never overlay public guest RSVP controls or auth screens
  if (pathname !== '/' && !pathname.startsWith('/app')) {
    return null;
  }

  const startGoogle = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      router.push('/login');
    } catch {
      router.push('/login');
    } finally {
      setSigningIn(false);
    }
  };

  const dockItems: Array<{
    href?: string;
    onClick?: () => void;
    label: string;
    icon: typeof Home;
    title?: string;
  }> = [
    { href: '/', label: dict.nav.home, icon: Home },
    { href: '/app', label: dict.nav.dockEvents, icon: LayoutGrid },
    { href: '/app/templates', label: dict.nav.themes, icon: Palette },
    { href: '/app/events/new', label: dict.nav.dockCreate, icon: PlusCircle },
    { href: '/app/calendar', label: dict.nav.calendar, icon: CalendarDays },
    user
      ? {
          href: '/app/settings',
          label: dict.nav.profile,
          icon: User,
          title: 'Profile & preferences',
        }
      : {
          onClick: () => void startGoogle(),
          label: signingIn ? '…' : dict.nav.signIn,
          icon: User,
          title: 'Sign in with Google',
        },
  ];

  return (
    <nav aria-label="Primary application dock" className={styles.dockWrap}>
      <div className={styles.dock}>
        {dockItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.href
            ? item.href === '/app'
              ? pathname === '/app' || (pathname.startsWith('/app/events/') && pathname !== '/app/events/new')
              : pathname === item.href
            : pathname.startsWith('/login');

          if (item.onClick) {
            return (
              <button
                key={item.label}
                type="button"
                title={item.title || item.label}
                aria-label={item.title || item.label}
                disabled={signingIn}
                onClick={item.onClick}
                className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className={styles.label}>{item.label}</span>
              </button>
            );
          }

          return (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href!}
              title={item.title || item.label}
              aria-label={item.title || item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className={styles.label}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
