'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Settings, LogIn, LogOut, Bell, CalendarDays } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const { dict } = useAppTheme();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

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
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className="sticky top-0 z-[80] w-full bg-canvas border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo (Cleanly aligned, zero overlap) */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <img
            src="/assets/brand/icon.svg"
            alt="inviteo"
            className="w-9 h-9 rounded-xl group-hover:scale-105 transition-transform shrink-0"
          />
          <div className="flex flex-col leading-none">
            <span
              className="text-xl font-bold tracking-tight text-foreground"
              style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}
            >
              inviteo
            </span>
            <span className="text-[10px] text-muted hidden sm:inline tracking-wider font-sans uppercase mt-0.5">
              {dict.brand.tagline}
            </span>
          </div>
        </Link>

        {/* Right: My Events + Auth / Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/app"
            aria-label="My Events"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs font-semibold text-foreground hover:border-foreground transition-colors"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">My Events</span>
          </Link>
          {user ? (
            <div className="flex items-center gap-2">
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="p-2 rounded-lg border border-border text-muted hover:text-foreground hover:bg-surface transition-colors relative"
                  title={dict.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-pink" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl border border-border bg-surface p-2 z-50">
                    <p className="px-3 py-2 text-xs font-bold text-foreground uppercase tracking-wider">
                      {dict.nav.notifications}
                    </p>
                    {notifications.length === 0 ? (
                      <p className="px-3 py-4 text-xs text-muted">No activity yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={`/app/events/${n.eventId}`}
                          onClick={() => setNotifOpen(false)}
                          className="block px-3 py-2.5 rounded-xl hover:bg-canvas transition-colors"
                        >
                          <p className="text-xs font-semibold text-foreground leading-snug">
                            {n.text}
                          </p>
                          <p className="text-[10px] text-muted mt-0.5 truncate">{n.eventTitle}</p>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
              <Link href="/app/settings" title="Profile & Preferences">
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="primary" size="sm" onClick={() => signOut()}>
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{dict.nav.signOut}</span>
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button variant="primary" size="sm">
                <LogIn className="w-3.5 h-3.5" />
                {dict.nav.signIn}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
