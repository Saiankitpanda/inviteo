'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Calendar, Plus, Compass, Settings, LogIn, LogOut, Moon, Sun, Globe, Bell } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const { locale, setLocale, appearance, setAppearance, theme, setTheme, dict } = useAppTheme();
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

  const toggleAppearance = () => {
    if (appearance === 'dark') {
      setAppearance('light');
    } else {
      setAppearance('dark');
    }
  };

  const toggleLocale = () => {
    setLocale(locale === 'en' ? 'hi' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-canvas/80 border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-purple-400 flex items-center justify-center p-2 shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            {/* Embedded Logo icon */}
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-white">
              <path
                d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-foreground font-serif">inviteo</span>
            <span className="text-[10px] text-muted -mt-1 hidden sm:inline tracking-wider font-sans uppercase">
              {dict.brand.tagline}
            </span>
          </div>
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/app"
            className="text-sm font-medium text-muted hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            {dict.nav.events}
          </Link>
          <Link
            href="/app/templates"
            className="text-sm font-medium text-muted hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4" />
            {dict.nav.templates}
          </Link>
          <Link
            href="/app/events/new"
            className="text-sm font-medium text-muted hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {dict.nav.create}
          </Link>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme switcher */}
          <button
            onClick={() => {
              const themes: Array<'amethyst' | 'emerald' | 'sapphire' | 'ruby'> = [
                'amethyst',
                'emerald',
                'sapphire',
                'ruby',
              ];
              const next = themes[(themes.indexOf(theme) + 1) % themes.length];
              setTheme(next);
            }}
            title={`Accent: ${theme}`}
            className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:scale-105 transition-transform"
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{
                backgroundColor:
                  theme === 'amethyst'
                    ? '#6d28d9'
                    : theme === 'emerald'
                    ? '#059669'
                    : theme === 'sapphire'
                    ? '#2563eb'
                    : '#e11d48',
              }}
            />
          </button>

          {/* Locale switcher */}
          <button
            onClick={toggleLocale}
            className="px-2 py-1 rounded-lg border border-border text-xs font-semibold text-muted hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1"
            title="Switch Language (English / हिन्दी)"
          >
            <Globe className="w-3.5 h-3.5" />
            {locale.toUpperCase()}
          </button>

          {/* Dark mode */}
          <button
            onClick={toggleAppearance}
            className="p-2 rounded-lg border border-border text-muted hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            title="Toggle Light / Dark mode"
          >
            {appearance === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* User auth */}
          {user ? (
            <div className="flex items-center gap-2">
              {/* Notifications bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="p-2 rounded-lg border border-border text-muted hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors relative"
                  title={dict.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-declined" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl p-2 z-50">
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
                          className="block px-3 py-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        >
                          <p className="text-xs font-semibold text-foreground leading-snug">{n.text}</p>
                          <p className="text-[10px] text-muted mt-0.5 truncate">{n.eventTitle}</p>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
              <Link href="/app/settings" className="hidden sm:inline">
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => signOut()}>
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
