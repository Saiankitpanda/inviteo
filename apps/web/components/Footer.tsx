'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { isPublicMarketingPath } from '@/lib/publicNav';
import { Globe, Moon, Sun } from 'lucide-react';

const PRODUCT_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#use-cases', label: 'Use Cases' },
  { href: '/app/events/new', label: 'Create Event' },
];

const COMPANY_LINKS = [
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
  { href: '/support', label: 'Support' },
  { href: '/help', label: 'Help Centre' },
];

const LEGAL_LINKS = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/cookie-policy', label: 'Cookie Policy' },
  { href: '/legal/guidelines', label: 'Community Guidelines' },
];

/** Compact legal row used inside the host workspace and trust-action flows. */
const COMPACT_LEGAL_LINKS = [
  { href: '/help', label: 'Help' },
  { href: '/support', label: 'Support' },
  { href: '/report', label: 'Report' },
  { href: '/privacy-policy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/cookie-policy', label: 'Cookies' },
  { href: '/legal/guidelines', label: 'Guidelines' },
];

function ThemeControls() {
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

  return (
    <div className="flex items-center justify-center lg:justify-end gap-2">
      <button
        type="button"
        onClick={() => setAppearance(isAfterHours ? 'light' : 'dark')}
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
  );
}

/**
 * Four-column publisher footer on public information pages; the compact
 * legal row everywhere else (host workspace, editors, auth, trust actions).
 */
export const Footer: React.FC = () => {
  const pathname = usePathname() || '';
  const publicPage = isPublicMarketingPath(pathname);

  return (
    <footer className="w-full border-t border-border pt-8 pb-36 mt-16 bg-canvas text-muted text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {publicPage ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
              {/* Column 1 — Brand */}
              <div className="col-span-2 md:col-span-1">
                <Link href="/" className="flex items-center gap-2.5 group">
                  <img
                    src="/assets/brand/icon.svg"
                    alt=""
                    className="w-9 h-9 rounded-xl shrink-0"
                  />
                  <span
                    className="text-xl font-bold tracking-tight text-foreground"
                    style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}
                  >
                    inviteo
                  </span>
                </Link>
                <p className="mt-3 leading-relaxed">
                  One link for the invitation, the RSVPs and everything in between. Free for hosts
                  and guests — always.
                </p>
              </div>

              {/* Column 2 — Product */}
              <nav aria-label="Product">
                <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  Product
                </p>
                <ul className="mt-3 space-y-2">
                  {PRODUCT_LINKS.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[32px] px-0.5 hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 3 — Company */}
              <nav aria-label="Company">
                <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  Company
                </p>
                <ul className="mt-3 space-y-2">
                  {COMPANY_LINKS.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[32px] px-0.5 hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 4 — Legal */}
              <nav aria-label="Legal">
                <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  Legal
                </p>
                <ul className="mt-3 space-y-2">
                  {LEGAL_LINKS.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[32px] px-0.5 hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="flex flex-col lg:flex-row items-center justify-between gap-4 border-t border-border pt-5">
              <p className="text-center lg:text-left text-[11px] opacity-80">
                © {new Date().getFullYear()} inviteo. Crafted for memorable celebrations.
              </p>
              <ThemeControls />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_auto] items-center gap-4 lg:gap-6">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 justify-center lg:justify-start">
                <span className="font-serif font-bold text-sm text-foreground leading-none">
                  inviteo
                </span>
                <span className="leading-none">— Bring people together. Always free.</span>
              </div>

              <nav
                aria-label="Footer"
                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
              >
                {COMPACT_LEGAL_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="hover:text-foreground transition-colors whitespace-nowrap inline-flex items-center min-h-[32px] px-0.5"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <ThemeControls />
            </div>

            <p className="text-center lg:text-left text-[11px] opacity-80">
              © {new Date().getFullYear()} inviteo. Crafted for memorable celebrations.
            </p>
          </>
        )}
      </div>
    </footer>
  );
};
