'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Settings, LogIn, LogOut, Bell, Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const { dict } = useAppTheme();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const load = () => {
      fetch(`/api/notifications?userId=${encodeURIComponent(user.uid)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.success) setNotifications(d.notifications);
        })
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [user]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-canvas/95 backdrop-blur-md">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[60px] sm:h-[72px] flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-[44px]">
          <img src="/assets/brand/icon.svg" alt="" className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl" />
          <span className="text-xl font-bold tracking-tight text-foreground font-serif lowercase">
            inviteo
          </span>
        </Link>

        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-muted"
          aria-label="Primary"
        >
          <a href="#templates" className="hover:text-foreground transition-colors min-h-[44px] inline-flex items-center">
            Templates
          </a>
          <a href="#how-it-works" className="hover:text-foreground transition-colors min-h-[44px] inline-flex items-center">
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/app" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm">
                  Your celebrations
                </Button>
              </Link>
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="p-2.5 rounded-xl border-0 bg-[var(--surface-2)] text-muted hover:text-foreground min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                  aria-label={dict.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-declined" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl border-0 bg-[var(--surface-2)] shadow-lg p-2 z-50">
                    {notifications.length === 0 ? (
                      <p className="px-3 py-4 text-xs text-muted">No activity yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={`/app/events/${n.eventId}`}
                          onClick={() => setNotifOpen(false)}
                          className="block px-3 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5"
                        >
                          <p className="text-xs font-semibold text-foreground">{n.text}</p>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
              <Link href="/app/settings" aria-label="Settings">
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => signOut()}>
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{dict.nav.signOut}</span>
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-flex text-sm font-medium text-muted hover:text-foreground min-h-[44px] items-center px-2">
                Sign in
              </Link>
              <Link href="/app/events/new">
                <Button variant="primary" size="sm" className="min-h-[44px]">
                  Create invitation
                </Button>
              </Link>
            </>
          )}

          <div className="relative md:hidden" ref={menuRef}>
            <button
              type="button"
              className="p-2.5 rounded-xl border-0 bg-[var(--surface-2)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border-0 bg-[var(--surface-2)] shadow-lg p-2 z-50 flex flex-col gap-1">
                <a href="#templates" onClick={() => setMenuOpen(false)} className="px-3 py-3 rounded-xl text-sm hover:bg-black/5 dark:hover:bg-white/5">
                  Templates
                </a>
                <a href="#how-it-works" onClick={() => setMenuOpen(false)} className="px-3 py-3 rounded-xl text-sm hover:bg-black/5 dark:hover:bg-white/5">
                  How it works
                </a>
                {!user && (
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="px-3 py-3 rounded-xl text-sm inline-flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <LogIn className="w-4 h-4" /> Sign in
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
