'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { authFetch } from '@/lib/authFetch';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Settings, LogIn, LogOut, Bell, CalendarDays, X } from 'lucide-react';

const NOTIF_CACHE_KEY = 'inviteo_notifications_cache';
const NOTIF_SEEN_KEY = 'inviteo_notifications_seen';
const NOTIF_SEEN_LIMIT = 100;

type NotificationItem = {
  id: string;
  kind?: string;
  text: string;
  at?: string | { _seconds?: number; seconds?: number; _nanoseconds?: number };
  eventId: string;
  eventTitle: string;
};

/** Firestore timestamps arrive as `{_seconds,_nanoseconds}`; plain ISO strings also work. */
function formatWhen(
  at: NotificationItem['at'],
  tr: (en: string, hi: string) => string,
  dateLocale: string
): string {
  if (!at) return '';
  let ms: number | null = null;
  if (typeof at === 'string') {
    const parsed = Date.parse(at);
    ms = Number.isNaN(parsed) ? null : parsed;
  } else if (typeof at === 'object') {
    const seconds = at._seconds ?? at.seconds;
    if (typeof seconds === 'number') ms = seconds * 1000;
  }
  if (!ms) return '';
  const diff = Date.now() - ms;
  if (diff < 60_000) return tr('now', 'अभी');
  if (diff < 3_600_000) return `${Math.max(1, Math.floor(diff / 60_000))}${tr('m', ' मि.')}`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}${tr('h', ' घं.')}`;
  return new Date(ms).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' });
}

/** Identity of one notification state: a new RSVP or an updated one gets a new key. */
function notifKey(n: NotificationItem): string {
  const at = typeof n.at === 'string' ? n.at : JSON.stringify(n.at ?? '');
  return `${n.id}@${at}`;
}

function persistSeen(uid: string, keys: string[]) {
  try {
    localStorage.setItem(`${NOTIF_SEEN_KEY}_${uid}`, JSON.stringify(keys));
  } catch {
    // ignore quota
  }
}

const KIND_EMOJI: Record<string, string> = {
  rsvp: '🎉',
  photo: '📸',
  announcement: '📣',
  reminder: '⏰',
};

export const Navbar: React.FC = () => {
  const { user, signOut, signInWithGoogle } = useAuth();
  const { dict, tr, dateLocale } = useAppTheme();
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [seenKeys, setSeenKeys] = useState<string[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifButtonRef = useRef<HTMLButtonElement>(null);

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
    if (!user) {
      setSeenKeys([]);
      return;
    }
    try {
      const raw = localStorage.getItem(`${NOTIF_SEEN_KEY}_${user.uid}`);
      const parsed = raw ? JSON.parse(raw) : [];
      setSeenKeys(Array.isArray(parsed) ? parsed.filter((k) => typeof k === 'string') : []);
    } catch {
      setSeenKeys([]);
    }
  }, [user]);

  useEffect(() => {
    if (!notifOpen || !user) return;
    setSeenKeys((prev) => {
      const next = [...new Set([...prev, ...notifications.map(notifKey)])].slice(-NOTIF_SEEN_LIMIT);
      if (next.length === prev.length && next.every((key, index) => key === prev[index])) return prev;
      persistSeen(user.uid, next);
      return next;
    });
  }, [notifOpen, notifications, user]);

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && notifOpen) {
        setNotifOpen(false);
        notifButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [notifOpen]);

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
      <div className="max-w-7xl mx-auto px-3 min-[360px]:px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 min-[360px]:gap-3 group shrink-0">
          <img
            src="/assets/brand/icon.svg"
            alt="inviteo"
            className="w-9 h-9 rounded-xl group-hover:scale-105 transition-transform shrink-0"
          />
          <div className="hidden min-[360px]:flex flex-col leading-none">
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

        <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-3">
          <Link
            href="/app"
            aria-label={dict.nav.events}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full border border-border text-xs font-semibold text-foreground hover:border-foreground transition-colors"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{dict.nav.events}</span>
          </Link>
          {user ? (
            <div className="flex items-center gap-2">
              <div className="relative" ref={notifRef}>
                <button
                  ref={notifButtonRef}
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-border text-muted hover:text-foreground hover:bg-surface transition-colors relative"
                  title={dict.nav.notifications}
                  aria-expanded={notifOpen}
                  aria-haspopup="true"
                  aria-controls="notif-panel"
                  aria-label={dict.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {notifications.some((n) => !seenKeys.includes(notifKey(n))) && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-pink" />
                  )}
                </button>
                {notifOpen && (
                  <div
                    id="notif-panel"
                    role="dialog"
                    aria-label={dict.nav.notifications}
                    className="fixed inset-x-3 top-[4.25rem] max-h-[min(26rem,calc(100vh-6rem))] overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl p-2 z-[90] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-80"
                  >
                    <div className="flex items-center justify-between px-3 pt-2 pb-1">
                      <p className="text-xs font-bold text-foreground uppercase tracking-wider">
                        {dict.nav.notifications}
                      </p>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label={tr('Close notifications', 'सूचनाएं बंद करें')}
                        className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-muted hover:text-foreground transition-colors sm:hidden"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="px-3 py-6 text-center text-xs text-muted">
                        {tr(
                          'No activity yet. Guest RSVPs and event updates land here.',
                          'अभी कोई गतिविधि नहीं। मेहमानों के RSVP और इवेंट अपडेट यहां दिखेंगे।'
                        )}
                      </p>
                    ) : (
                      <ul className="space-y-1">
                        {notifications.map((n) => {
                          const when = formatWhen(n.at, tr, dateLocale);
                          return (
                            <li key={n.id}>
                              <Link
                                href={`/app/events/${n.eventId}`}
                                onClick={() => setNotifOpen(false)}
                                className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-canvas transition-colors"
                              >
                                <span
                                  aria-hidden="true"
                                  className="w-9 h-9 shrink-0 rounded-[10px] bg-canvas border border-border flex items-center justify-center text-base"
                                >
                                  {KIND_EMOJI[n.kind || ''] || '🔔'}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-xs font-semibold text-foreground leading-snug">
                                    {n.text}
                                  </span>
                                  <span className="block text-[10px] text-muted mt-0.5 truncate">
                                    {n.eventTitle}
                                  </span>
                                </span>
                                {when && (
                                  <span className="shrink-0 text-[10px] text-muted mt-0.5">
                                    {when}
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
              <Link href="/app/settings" title={tr('Profile & Preferences', 'प्रोफ़ाइल और पसंद')}>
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
              aria-label={tr('Sign in with Google', 'Google से साइन इन करें')}
              title={tr('Sign in with Google', 'Google से साइन इन करें')}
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
              {tr('Sign out?', 'साइन आउट करें?')}
            </h2>
            <p className="mt-2 text-center text-sm text-muted">
              {tr(
                'Are you sure you want to leave this session? You can sign back in with Google anytime.',
                'क्या आप सच में इस सेशन से बाहर निकलना चाहते हैं? आप कभी भी Google से दोबारा साइन इन कर सकते हैं।'
              )}
            </p>
            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <Button
                variant="secondary"
                className="w-full"
                type="button"
                disabled={signingOut}
                onClick={() => setSignOutOpen(false)}
              >
                {tr('Stay signed in', 'साइन इन रहें')}
              </Button>
              <Button
                variant="primary"
                className="w-full"
                type="button"
                isLoading={signingOut}
                onClick={confirmSignOut}
              >
                <LogOut className="w-3.5 h-3.5" />
                {tr('Yes, sign out', 'हां, साइन आउट करें')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
