'use client';

import React from 'react';
import Link from 'next/link';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Globe, Moon, Sun } from 'lucide-react';

export const Footer: React.FC = () => {
  const { locale, setLocale, appearance, setAppearance, theme, setTheme } = useAppTheme();

  const cycleTheme = () => {
    const themes: Array<'amethyst' | 'emerald' | 'sapphire' | 'ruby'> = [
      'amethyst',
      'emerald',
      'sapphire',
      'ruby',
    ];
    setTheme(themes[(themes.indexOf(theme) + 1) % themes.length]);
  };

  return (
    <footer className="w-full border-t border-border pt-8 pb-28 mt-16 bg-canvas text-muted text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-sm text-foreground">inviteo</span>
            <span>— Bring people together.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link href="/help" className="hover:text-foreground transition-colors">
              Help Centre
            </Link>
            <Link href="/support" className="hover:text-foreground transition-colors">
              Support
            </Link>
            <Link href="/report" className="hover:text-foreground transition-colors">
              Report Abuse
            </Link>
            <Link href="/legal/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/legal/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="/legal/cookies" className="hover:text-foreground transition-colors">
              Cookies
            </Link>
            <Link href="/legal/guidelines" className="hover:text-foreground transition-colors">
              Guidelines
            </Link>
          </div>

          {/* Bottom Color, Language & Theme Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleTheme}
              title={`Color Theme: ${theme}`}
              className="h-9 px-2.5 rounded-xl border border-border bg-surface/60 flex items-center gap-1.5 text-xs font-medium text-foreground hover:border-primary/50 transition-colors"
            >
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0"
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
              <span className="capitalize">{theme}</span>
            </button>

            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
              className="h-9 px-2.5 rounded-xl border border-border bg-surface/60 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors flex items-center gap-1"
              title="Switch Language (English / हिन्दी)"
            >
              <Globe className="w-3.5 h-3.5" />
              {locale.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setAppearance(appearance === 'dark' ? 'light' : 'dark')}
              className="h-9 px-2.5 rounded-xl border border-border bg-surface/60 text-foreground hover:border-primary/50 transition-colors flex items-center gap-1"
              title="Toggle Light / Dark mode"
            >
              {appearance === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="capitalize">{appearance === 'dark' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </div>

        <div className="text-center md:text-left text-[11px] opacity-80">
          © {new Date().getFullYear()} inviteo. Crafted for memorable celebrations.
        </div>
      </div>
    </footer>
  );
};
