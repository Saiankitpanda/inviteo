/* From Uiverse.io by mymiamo - https://uiverse.io/mymiamo/yellow-rattlesnake-26
   MIT License, Copyright (c) mymiamo (Eray Durupınar) */
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CalendarDays, PlusCircle, LayoutGrid, Palette, User } from 'lucide-react';
import styles from './GlassDock.module.css';

const DOCK_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/app', label: 'Events', icon: LayoutGrid },
  { href: '/app/templates', label: 'Themes', icon: Palette },
  { href: '/app/events/new', label: 'Create', icon: PlusCircle },
  { href: '/app/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/app/settings', label: 'Profile', icon: User },
];

export function GlassDock() {
  const pathname = usePathname() || '';

  // Authenticated product dock only — hide on marketing home and public guest/auth pages
  if (!pathname.startsWith('/app')) {
    return null;
  }

  return (
    <nav aria-label="Primary application dock" className={styles.dockWrap}>
      <div className={styles.dock}>
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/app'
              ? pathname === '/app' || pathname.startsWith('/app/events/') && pathname !== '/app/events/new'
              : pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
