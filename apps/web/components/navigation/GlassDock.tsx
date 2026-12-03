/* From Uiverse.io by mymiamo - https://uiverse.io/mymiamo/yellow-rattlesnake-26
   MIT License, Copyright (c) mymiamo (Eray Durupınar) */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, CalendarDays, PlusCircle, LayoutGrid, Palette, User } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { activeDockItem, dockVisibleOn, type DockItemId } from '@/lib/dockNav';
import styles from './GlassDock.module.css';

export function GlassDock() {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { user, signInWithGoogle } = useAuth();
  const { dict, tr } = useAppTheme();
  const [signingIn, setSigningIn] = useState(false);
  // Avoid a hydration flash: only trust the router pathname after mount.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keep the dock on the homepage, the host workspace and the sign-in screen so
  // the active item always keeps its highlight — including "Sign in" on /login.
  // Never overlay public guest RSVP pages or auth-critical flows.
  if (!dockVisibleOn(pathname)) {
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
    id: DockItemId;
    href?: string;
    onClick?: () => void;
    label: string;
    icon: typeof Home;
    title?: string;
  }> = [
    { id: 'home', href: '/', label: dict.nav.home, icon: Home, title: dict.nav.home },
    { id: 'events', href: '/app', label: dict.nav.dockEvents, icon: LayoutGrid, title: dict.nav.dockEvents },
    { id: 'themes', href: '/app/templates', label: dict.nav.themes, icon: Palette, title: dict.nav.themes },
    { id: 'create', href: '/app/events/new', label: dict.nav.dockCreate, icon: PlusCircle, title: dict.nav.dockCreate },
    { id: 'calendar', href: '/app/calendar', label: dict.nav.calendar, icon: CalendarDays, title: dict.nav.calendar },
    user
      ? {
          id: 'account',
          href: '/app/settings',
          label: dict.nav.profile,
          icon: User,
          title: tr('Profile & preferences', 'प्रोफ़ाइल और पसंद'),
        }
      : {
          id: 'account',
          onClick: () => void startGoogle(),
          label: signingIn ? '…' : dict.nav.signIn,
          icon: User,
          title: tr('Sign in with Google', 'Google से साइन इन करें'),
        },
  ];

  const activeId = mounted ? activeDockItem(pathname, Boolean(user)) : null;

  return (
    <nav
      aria-label={tr('Primary application dock', 'मुख्य ऐप डॉक')}
      className={`${styles.dockWrap} ${pathname.startsWith('/app') ? styles.workspace : ''}`}
    >
      <div className={styles.dock}>
        {dockItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;

          if (item.onClick) {
            return (
              <button
                key={`account-${item.label}`}
                type="button"
                title={item.title || item.label}
                aria-label={item.title || item.label}
                aria-current={isActive ? 'page' : undefined}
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
              key={`${item.id}`}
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
