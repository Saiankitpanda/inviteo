'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { authFetch } from '@/lib/authFetch';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Settings, LogIn, LogOut, Bell, CalendarDays } from 'lucide-react';

const NOTIF_CACHE_KEY = 'inviteo_notifications_cache';

export const Navbar: React.FC = () => {
  const { user, signOut, signInWithGoogle } = useAuth();
  const { dict } = useAppTheme();
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      // Start Google from this click (keeps user gesture → popup works).
      await signInWithGoogle();
      router.push('/login');
    } catch {
      router.push('/login');
    } finally {
      setSigningIn(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    try {
      const cached = sessionStorage.getItem(`${NOTIF_CACHE_KEY}_${user.uid}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) setNotifications(parsed);
      }
    } catch {
      // ignore
    }

    let cancelled = false;
    const load = () => {
      authFetch('/api/notifications')
        .then((r) => r.json())
        .then((d) => {
          if (cancelled || !d.success) return;
          setNotifications(d.notifications);
          try {
            sessionStorage.setItem(
              `${NOTIF_CACHE_KEY}_${user.uid}`,
              JSON.stringify(d.notifications)
            );
          } catch {
            // ignore quota
          }
        })
        .catch(() => {});
    };
    load();
    // Slower poll on phones to cut RAM/network churn
    const coarse =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const id = window.setInterval(load, coarse ? 90000 : 45000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [user]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const confirmSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setSignOutOpen(false);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-[80] w-full bg-canvas border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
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

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/app"
            aria-label="My Events"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full border border-border text-xs font-semibold text-foreground hover:border-foreground transition-colors"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{dict.nav.events}</span>
          </Link>
          {user ? (
            <div className="flex items-center gap-2">
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-border text-muted hover:text-foreground hover:bg-surface transition-colors relative"
                  title={dict.nav.notifications}
                  aria-expanded={notifOpen}
                  aria-label={dict.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-pink" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] max-h-96 overflow-y-auto rounded-2xl border border-border bg-surface p-2 z-50">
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
              <Button variant="primary" size="sm" onClick={() => setSignOutOpen(true)}>
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{dict.nav.signOut}</span>
              </Button>
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              isLoading={signingIn}
              onClick={() => void handleGoogleSignIn()}
              aria-label="Sign in with Google"
              title="Sign in with Google"
            >
              <LogIn className="w-3.5 h-3.5" />
              {dict.nav.signIn}
            </Button>
          )}
        </div>
      </div>

      {signOutOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-title"
          onClick={() => !signingOut && setSignOutOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-4xl text-center leading-none" aria-hidden="true">
              🚪
            </p>
            <h2 id="signout-title" className="mt-3 text-center text-lg font-serif font-bold text-foreground">
              Sign out?
            </h2>
            <p className="mt-2 text-center text-sm text-muted">
              Are you sure you want to leave this session? You can sign back in with Google anytime.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <Button
                variant="secondary"
                className="w-full"
                type="button"
                disabled={signingOut}
                onClick={() => setSignOutOpen(false)}
              >
                Stay signed in
              </Button>
              <Button
                variant="primary"
                className="w-full"
                type="button"
                isLoading={signingOut}
                onClick={confirmSignOut}
              >
                <LogOut className="w-3.5 h-3.5" />
                Yes, sign out
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
