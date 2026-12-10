'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { isPublicMarketingPath } from '@/lib/publicNav';
import { Globe, Moon, Sun } from 'lucide-react';

const PRODUCT_LINKS = [
  { href: '/about#features', label: { en: 'Features', hi: 'फ़ीचर्स' } },
  { href: '/#how-it-works', label: { en: 'How It Works', hi: 'कैसे काम करता है' } },
  { href: '/about#use-cases', label: { en: 'Use Cases', hi: 'उपयोग के मामले' } },
  { href: '/app/events/new', label: { en: 'Create Event', hi: 'इवेंट बनाएं' } },
];

const COMPANY_LINKS = [
  { href: '/about', label: { en: 'About Us', hi: 'हमारे बारे में' } },
  { href: '/contact', label: { en: 'Contact', hi: 'संपर्क' } },
  { href: '/support', label: { en: 'Support', hi: 'सपोर्ट' } },
  { href: '/help', label: { en: 'Help Centre', hi: 'सहायता केंद्र' } },
];

const LEGAL_LINKS = [
  { href: '/privacy-policy', label: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' } },
  { href: '/terms', label: { en: 'Terms of Service', hi: 'सेवा की शर्तें' } },
  { href: '/cookie-policy', label: { en: 'Cookie Policy', hi: 'कुकी नीति' } },
  { href: '/legal/guidelines', label: { en: 'Community Guidelines', hi: 'सामुदायिक दिशानिर्देश' } },
];

const COMPACT_LEGAL_LINKS = [
  { href: '/help', label: { en: 'Help', hi: 'मदद' } },
  { href: '/support', label: { en: 'Support', hi: 'सपोर्ट' } },
  { href: '/report', label: { en: 'Report', hi: 'रिपोर्ट' } },
  { href: '/privacy-policy', label: { en: 'Privacy', hi: 'प्राइवेसी' } },
  { href: '/terms', label: { en: 'Terms', hi: 'शर्तें' } },
  { href: '/cookie-policy', label: { en: 'Cookies', hi: 'कुकीज़' } },
  { href: '/legal/guidelines', label: { en: 'Guidelines', hi: 'दिशानिर्देश' } },
];

/**
 * Four-column publisher footer on public information pages; the compact
 * legal row everywhere else (host workspace, editors, auth, trust actions).
 */
export const Footer: React.FC<{ flush?: boolean }> = ({ flush = false }) => {
  const { locale, setLocale, appearance, setAppearance, tr } = useAppTheme();
  const pathname = usePathname() || '';
  const publicPage = isPublicMarketingPath(pathname);
  const hi = locale === 'hi';

  const label = (l: { en: string; hi: string }) => (hi ? l.hi : l.en);

  return (
    <footer
      className={`w-full border-t border-border pt-8 pb-36 bg-canvas text-muted text-xs ${flush ? 'mt-0' : 'mt-16'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {publicPage ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
              {/* Column 1 — Brand */}
              <div className="col-span-2 md:col-span-1">
                <Link href="/" className="flex items-center gap-2.5 group">
                  <img
                    src="/assets/brand/logo.png"
                    alt=""
                    width={58}
                    height={36}
                    className="h-9 w-auto shrink-0"
                  />
                  <span
                    className="text-xl font-bold tracking-tight text-foreground"
                    style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}
                  >
                    inviteo
                  </span>
                </Link>
                <p className="mt-3 leading-relaxed">
                  {tr(
                    'One link for the invitation, the RSVPs and everything in between. Free for hosts and guests — always.',
                    'निमंत्रण, RSVP और बीच की हर बात के लिए बस एक लिंक। होस्ट और मेहमानों के लिए हमेशा मुफ़्त।'
                  )}
                </p>
              </div>

              {/* Column 2 — Product */}
              <nav aria-label={tr('Product', 'उत्पाद')}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  {tr('Product', 'उत्पाद')}
                </p>
                <ul className="mt-3 space-y-2">
                  {PRODUCT_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[32px] px-0.5 hover:text-foreground transition-colors"
                      >
                        {label(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 3 — Company */}
              <nav aria-label={tr('Company', 'कंपनी')}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  {tr('Company', 'कंपनी')}
                </p>
                <ul className="mt-3 space-y-2">
                  {COMPANY_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[32px] px-0.5 hover:text-foreground transition-colors"
                      >
                        {label(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Column 4 — Legal */}
              <nav aria-label={tr('Legal', 'कानूनी')}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  {tr('Legal', 'कानूनी')}
                </p>
                <ul className="mt-3 space-y-2">
                  {LEGAL_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[32px] px-0.5 hover:text-foreground transition-colors"
                      >
                        {label(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="flex flex-col lg:flex-row items-center justify-between gap-4 border-t border-border pt-5">
              <p className="text-center lg:text-left text-[11px] opacity-80">
                © {new Date().getFullYear()} inviteo.{' '}
                {tr('Crafted for memorable celebrations.', 'यादगार जश्न के लिए बनाया गया।')}
              </p>
              <div className="flex items-center justify-center lg:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
                  className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:border-foreground transition-colors flex items-center gap-1"
                  title={tr('Switch Language (English / हिन्दी)', 'भाषा बदलें (English / हिन्दी)')}
                >
                  <Globe className="w-3.5 h-3.5" />
                  {locale.toUpperCase()}
                </button>

                <button
                  type="button"
                  onClick={() => setAppearance(appearance === 'dark' ? 'light' : 'dark')}
                  className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface text-foreground hover:border-foreground transition-colors flex items-center gap-1"
                  title={tr('Toggle Light / Dark mode', 'लाइट / डार्क मोड बदलें')}
                >
                  {appearance === 'dark' ? (
                    <Sun className="w-3.5 h-3.5" />
                  ) : (
                    <Moon className="w-3.5 h-3.5" />
                  )}
                  <span className="capitalize">
                    {appearance === 'dark' ? tr('Dark', 'डार्क') : tr('Light', 'लाइट')}
                  </span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_auto] items-center gap-4 lg:gap-6">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 justify-center lg:justify-start">
                <span className="font-serif font-bold text-sm text-foreground leading-none">
                  inviteo
                </span>
                <span className="leading-none">
                  {tr('— Bring people together. Always free.', '— लोगों को एक साथ लाएं। हमेशा मुफ़्त।')}
                </span>
              </div>

              <nav
                aria-label={tr('Footer', 'फ़ुटर')}
                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
              >
                {COMPACT_LEGAL_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="hover:text-foreground transition-colors whitespace-nowrap inline-flex items-center min-h-11 px-1"
                  >
                    {label(link.label)}
                  </Link>
                ))}
              </nav>

              <div className="flex items-center justify-center lg:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
                  className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:border-foreground transition-colors flex items-center gap-1"
                  title={tr('Switch Language (English / हिन्दी)', 'भाषा बदलें (English / हिन्दी)')}
                >
                  <Globe className="w-3.5 h-3.5" />
                  {locale.toUpperCase()}
                </button>

                <button
                  type="button"
                  onClick={() => setAppearance(appearance === 'dark' ? 'light' : 'dark')}
                  className="min-h-[44px] px-2.5 rounded-xl border border-border bg-surface text-foreground hover:border-foreground transition-colors flex items-center gap-1"
                  title={tr('Toggle Light / Dark mode', 'लाइट / डार्क मोड बदलें')}
                >
                  {appearance === 'dark' ? (
                    <Sun className="w-3.5 h-3.5" />
                  ) : (
                    <Moon className="w-3.5 h-3.5" />
                  )}
                  <span className="capitalize">
                    {appearance === 'dark' ? tr('Dark', 'डार्क') : tr('Light', 'लाइट')}
                  </span>
                </button>
              </div>
            </div>

            <p className="text-center lg:text-left text-[11px] opacity-80">
              © {new Date().getFullYear()} inviteo.{' '}
              {tr('Crafted for memorable celebrations.', 'यादगार जश्न के लिए बनाया गया।')}
            </p>
          </>
        )}
      </div>
    </footer>
  );
};
