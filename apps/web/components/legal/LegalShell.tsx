'use client';

import React from 'react';
import Link from 'next/link';
import { LifeBuoy, ShieldAlert } from 'lucide-react';
import { useAppTheme } from '@/lib/context/ThemeContext';

export interface LegalSectionLink {
  id: string;
  label: string;
}

interface LegalShellProps {
  kicker: string;
  title: string;
  lead: string;
  updated?: string;
  sections: LegalSectionLink[];
  related?: Array<{ href: string; label: string; hint: string }>;
  children: React.ReactNode;
}

/**
 * Shared editorial shell for the inviteo trust pages (help, legal, policies).
 * Mobile-first: jump-chip rail on small screens, sticky table of contents on
 * desktop, related-links footer and a support card. Brand-only — never shows
 * any personal identity.
 */
export const LegalShell: React.FC<LegalShellProps> = ({
  kicker,
  title,
  lead,
  updated,
  sections,
  related = [],
  children,
}) => {
  const { tr } = useAppTheme();
  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
          ✶ {kicker}
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-[1.08]">
          {title}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed max-w-2xl">{lead}</p>
        {updated && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-pink" aria-hidden="true" />
            {tr('Last updated:', 'अंतिम अपडेट:')} {updated}
          </p>
        )}
      </header>

      {/* Mobile jump rail */}
      <nav
        aria-label={tr('On this page', 'इस पृष्ठ पर')}
        className="lg:hidden mt-6 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="shrink-0 inline-flex items-center min-h-11 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-muted hover:text-foreground hover:border-foreground transition-colors whitespace-nowrap"
          >
            {section.label}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-8 lg:gap-12 items-start">
        {/* Main content */}
        <article className="max-w-3xl space-y-6">{children}</article>

        {/* Desktop rail */}
        <aside className="hidden lg:block sticky top-24 space-y-4">
          <nav aria-label={tr('On this page', 'इस पृष्ठ पर')} className="glass p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{tr('On this page', 'इस पृष्ठ पर')}</p>
            <ul className="mt-3 space-y-1">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:text-foreground hover:bg-canvas transition-colors"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="glass p-4 space-y-3">
            <LifeBuoy className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground leading-snug">{tr('Need a human?', 'किसी व्यक्ति से बात करनी है?')}</p>
            <p className="text-xs text-muted leading-relaxed">
              {tr(
                'Our support team answers tickets about accounts, invites and privacy.',
                'हमारी सहायता टीम खातों, निमंत्रणों और गोपनीयता से जुड़े टिकटों का उत्तर देती है।',
              )}
            </p>
            <Link
              href="/support"
              className="inline-flex items-center justify-center min-h-[44px] w-full rounded-xl bg-ink text-paper text-xs font-bold hover:opacity-90 transition-opacity"
            >
              {tr('Contact support', 'सहायता से संपर्क करें')}
            </Link>
          </div>
        </aside>
      </div>

      {/* Related pages */}
      {related.length > 0 && (
        <footer className="mt-12 border-t border-border pt-8">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{tr('Related pages', 'संबंधित पृष्ठ')}</p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {related.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200"
              >
                <span className="block text-sm font-bold text-foreground">{item.label}</span>
                <span className="mt-1 block text-xs text-muted leading-relaxed">{item.hint}</span>
              </Link>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 text-xs text-muted leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {tr(
              'Nothing on this page identifies an individual person. inviteo communicates with you through the brand and the official support address only.',
              'इस पृष्ठ पर कोई भी जानकारी किसी व्यक्ति विशेष की पहचान नहीं कराती। inviteo आपसे केवल ब्रांड और आधिकारिक सहायता पते के माध्यम से संपर्क करता है।',
            )}
          </p>
        </footer>
      )}
    </div>
  );
};
