'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Globe, Moon, Sun } from 'lucide-react';

export const Footer: React.FC = () => {
  const { locale, setLocale, appearance, setAppearance } = useAppTheme();
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => setSystemDark(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  const isAfterHours = appearance === 'dark' || (appearance === 'system' && systemDark);
  const modeLabel = isAfterHours ? 'After Hours' : 'Day';

  const toggleMode = () => {
    setAppearance(isAfterHours ? 'light' : 'dark');
  };

  const legalLinks = [
    { href: '/help', label: 'Help' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/support', label: 'Support' },
    { href: '/report', label: 'Report' },
    { href: '/legal/privacy', label: 'Privacy' },
    { href: '/legal/terms', label: 'Terms' },
    { href: '/legal/cookies', label: 'Cookies' },
    { href: '/legal/guidelines', label: 'Guidelines' },
  ];

  return (
    <footer className="w-full border-t border-border pt-8 pb-36 mt-16 bg-canvas text-muted text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_auto] items-center gap-4 lg:gap-6">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 justify-center lg:justify-start">
            <span className="font-serif font-bold text-sm text-foreground leading-none">
              inviteo
            </span>
            <span className="leading-none">— Bring people together.</span>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
          >
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-foreground transition-colors whitespace-nowrap inline-flex items-center min-h-[32px] px-0.5"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-center lg:justify-end gap-2">
            <button
              type="button"
              onClick={toggleMode}
              title={`Colour mode: ${modeLabel}`}
              aria-pressed={isAfterHours}
              className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface flex items-center gap-1.5 text-xs font-medium text-foreground hover:border-foreground transition-colors"
            >
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0 border border-ink"
                style={{ backgroundColor: isAfterHours ? '#FF3D9A' : '#D7FF00' }}
              />
              <span>{modeLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
              className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:border-foreground transition-colors flex items-center gap-1"
              title="Switch Language (English / हिन्दी)"
            >
              <Globe className="w-3.5 h-3.5" />
              {locale.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setAppearance(appearance === 'dark' ? 'light' : 'dark')}
              className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface text-foreground hover:border-foreground transition-colors flex items-center gap-1"
              title="Toggle Light / Dark mode"
            >
              {appearance === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span className="capitalize">{appearance === 'dark' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </div>

        <p className="text-center lg:text-left text-[11px] opacity-80">
          © {new Date().getFullYear()} inviteo. Crafted for memorable celebrations.
        </p>
      </div>
    </footer>
  );
};
