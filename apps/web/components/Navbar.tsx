'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { isPublicMarketingPath } from '@/lib/publicNav';
import { Button } from '@/components/ui/Button';
import { Settings, LogIn, LogOut } from 'lucide-react';

/** Public marketing links — desktop only, public information pages only. */
const MARKETING_LINKS = [
  { href: '/#features', label: { en: 'Features', hi: 'फ़ीचर्स' } },
  { href: '/#how-it-works', label: { en: 'How It Works', hi: 'कैसे काम करता है' } },
  { href: '/#use-cases', label: { en: 'Use Cases', hi: 'उपयोग के मामले' } },
  { href: '/about', label: { en: 'About', hi: 'हमारे बारे में' } },
  { href: '/contact', label: { en: 'Contact', hi: 'संपर्क' } },
];

export const Navbar: React.FC = () => {
  const { user, signOut, signInWithGoogle } = useAuth();
  const { dict, tr, locale } = useAppTheme();
  const router = useRouter();
  const pathname = usePathname() || '';
  const showMarketingLinks = isPublicMarketingPath(pathname);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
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
            src="/assets/brand/logo.png"
            alt="inviteo"
            width={58}
            height={36}
            className="h-9 w-auto group-hover:scale-105 transition-transform shrink-0"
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

        {showMarketingLinks && (
          <nav aria-label={tr('Public pages', 'सार्वजनिक पेज')} className="hidden lg:flex items-center gap-1">
            {MARKETING_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center min-h-[40px] px-2.5 rounded-full text-sm font-medium text-muted hover:text-foreground hover:bg-surface transition-colors whitespace-nowrap"
              >
                {locale === 'hi' ? link.label.hi : link.label.en}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/app/settings" title={tr('Settings', 'सेटिंग्स')} aria-label={tr('Settings', 'सेटिंग्स')}>
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                  <span>{tr('Settings', 'सेटिंग्स')}</span>
                </Button>
              </Link>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSignOutOpen(true)}
                aria-label={dict.nav.signOut}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{dict.nav.signOut}</span>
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
