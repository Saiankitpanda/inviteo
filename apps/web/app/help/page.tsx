'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { LegalShell } from '@/components/legal/LegalShell';
import { Search, ChevronDown, LifeBuoy, ShieldAlert, Trash2, Mail } from 'lucide-react';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

interface Faq {
  q: string;
  a: string;
}

interface FaqCategory {
  id: string;
  title: string;
  blurb: string;
  faqs: Faq[];
}

const CATEGORIES: FaqCategory[] = [
  {
    id: 'hosts',
    title: 'For hosts',
    blurb: 'Creating, styling and managing invitations.',
    faqs: [
      {
        q: 'Is inviteo really free?',
        a: 'Yes — inviteo is free for hosts and guests, always. No paid plans, no trials, no credit cards. Invitations, RSVPs, event rooms, reminders and photo albums are all included.',
      },
      {
        q: 'How do I create an invitation?',
        a: 'Sign in, open the Create tab (or tap Create an Invitation), pick a theme as your starting point, add your event details, style the card, then publish. The whole flow takes about 30 seconds — no design skills needed.',
      },
      {
        q: 'Can I edit an invitation after publishing?',
        a: 'Yes. Open the event from My Events and choose Manage. Changes go live on the same link immediately; guests always see the latest details.',
      },
      {
        q: 'Do guests need to install an app to RSVP?',
        a: 'No. Guests open your invitation link in any mobile or desktop browser and can RSVP, answer your questions, and export the event to Google Calendar or Apple Calendar (.ics) in seconds.',
      },
      {
        q: 'How do I share my invitation?',
        a: 'After publishing you get a share link with QR, WhatsApp and copy actions. Add the event to your own calendar with one tap, and download an .ics file to send anywhere.',
      },
      {
        q: 'How do themes work?',
        a: 'inviteo ships with a studio of curated themes. Pick one as a start, then make it yours in the builder — fonts, background effects, cover art and accent colours.',
      },
      {
        q: 'How do I add co-hosts?',
        a: 'Open your event → Overview → Co-hosts and add a co-host by phone or email. When they sign in with that identity, dashboard access links automatically.',
      },
      {
        q: 'How do reminders work?',
        a: 'Schedule reminders from the event workspace, choose the audience (everyone or only non-responders), and set the date and time. You can send immediately or cancel pending reminders.',
      },
      {
        q: 'Can I password-protect an invitation or hide my venue?',
        a: 'Yes. Set an optional password in the builder (stored as a secure hash, never in plain text) and choose to hide the exact address until a guest submits their RSVP.',
      },
    ],
  },
  {
    id: 'guests',
    title: 'For guests',
    blurb: 'Opening invitations and responding.',
    faqs: [
      {
        q: 'How do I RSVP?',
        a: 'Open the invitation link, tap the card to expand it, and choose Going, Maybe or Can\u2019t make it. You can answer the host\u2019s questions, add plus-ones where allowed, and change your response anytime.',
      },
      {
        q: 'Do I need an inviteo account to respond?',
        a: 'You sign in with Google (no password to remember) so your response is saved to your identity and the host sees who is coming. It takes a few seconds.',
      },
      {
        q: 'How do I change or cancel my RSVP?',
        a: 'Reopen the invitation link and pick a new response. Your previous response is replaced and the host\u2019s count updates automatically.',
      },
      {
        q: 'The address is hidden. When will I see it?',
        a: 'Hosts can hide the exact venue until you RSVP. Once you respond, the venue and directions appear on the page — for your personal use only.',
      },
      {
        q: 'How do I add the event to my calendar?',
        a: 'The invitation page has Add to Google Calendar and a downloadable .ics file for Apple Calendar, Outlook and other apps.',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account & privacy',
    blurb: 'Your data, your account, your choices.',
    faqs: [
      {
        q: 'How do I delete my account?',
        a: 'Use the Delete Account page (linked from Settings and the Help Centre). We remove your profile and personal information in line with our retention policy.',
      },
      {
        q: 'What data does inviteo collect?',
        a: 'Only what the product needs: sign-in identity, event content, RSVP records and collaboration content. The full detail is in our Privacy Policy.',
      },
      {
        q: 'How do I report abuse?',
        a: 'Use the Report page or the in-app report controls on messages and content. Include the invitation link and context — you will get a reference ID.',
      },
      {
        q: 'Can I export my data?',
        a: 'Contact support with a portability request and we will provide the data you created in a structured format.',
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    blurb: 'Quick fixes for common problems.',
    faqs: [
      {
        q: 'My invitation link won\u2019t open.',
        a: 'Check the link is complete and the event hasn\u2019t been cancelled or revoked by the host. If it still fails, ask the host to re-share the link.',
      },
      {
        q: 'I didn\u2019t receive my verification code.',
        a: 'Wait a minute and check your SMS app, then try again. On the development preview the demo code is 123456. Production SMS requires the configured provider.',
      },
      {
        q: 'My events disappeared from My Events.',
        a: 'You may be signed in with a different account. Sign out and back in with the account you used to create them, or check the All tab.',
      },
      {
        q: 'Photos won\u2019t upload to the shared album.',
        a: 'The album uses a shared Google Drive folder link. Confirm you\u2019re signed in to the Google account with access, and that the link hasn\u2019t been changed by the host.',
      },
    ],
  },
];

const SECTIONS = [
  { id: 'topics', label: 'Topics' },
  { id: 'faq', label: 'FAQ' },
];

export default function HelpCentrePage() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!q) return CATEGORIES;
    return CATEGORIES.map((cat) => ({
      ...cat,
      faqs: cat.faqs.filter(
        (faq) =>
          faq.q.toLowerCase().includes(q) || faq.a.toLowerCase().includes(q),
      ),
    })).filter((cat) => cat.faqs.length > 0);
  }, [q]);

  const totalMatches = filtered.reduce((sum, cat) => sum + cat.faqs.length, 0);
  const anyOpen = Object.values(open).some(Boolean);
  const toggle = (key: string) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  const expandAll = () => {
    if (anyOpen) {
      setOpen({});
      return;
    }
    const next: Record<string, boolean> = {};
    filtered.forEach((cat) => cat.faqs.forEach((faq) => (next[faq.q] = true)));
    setOpen(next);
  };

  return (
    <LegalShell
      kicker="Help Centre"
      title="How can we help?"
      lead="Browse topics, search your question, or reach a human. Everything here works — support tickets are persisted with a reference ID, reports reach the moderation queue, and account deletion is one form away."
      sections={SECTIONS}
      related={[
        { href: '/support', label: 'Contact support', hint: 'Open a ticket and get a reference ID.' },
        { href: '/report', label: 'Report abuse', hint: 'Flag unsafe invitations or behaviour.' },
        { href: '/account/delete', label: 'Delete account', hint: 'Remove your account and data.' },
        { href: '/legal/privacy', label: 'Privacy Policy', hint: 'How your data is handled.' },
        { href: '/legal/terms', label: 'Terms & Conditions', hint: 'The rules of using inviteo.' },
      ]}
    >
      {/* Quick actions */}
      <section id="topics" className="scroll-mt-24 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link href="/support" className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200">
          <LifeBuoy className="w-5 h-5 text-foreground" aria-hidden="true" />
          <span className="mt-2 block text-sm font-bold text-foreground">Contact Support</span>
          <span className="mt-1 block text-xs text-muted leading-relaxed">
            Submit a persisted ticket and get a tracking ID.
          </span>
        </Link>
        <Link href="/report" className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200">
          <ShieldAlert className="w-5 h-5 text-pink" aria-hidden="true" />
          <span className="mt-2 block text-sm font-bold text-foreground">Report Abuse</span>
          <span className="mt-1 block text-xs text-muted leading-relaxed">
            Flag unsafe invitations, spam or guideline violations.
          </span>
        </Link>
        <Link href="/account/delete" className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200">
          <Trash2 className="w-5 h-5 text-declined" aria-hidden="true" />
          <span className="mt-2 block text-sm font-bold text-foreground">Delete Account</span>
          <span className="mt-1 block text-xs text-muted leading-relaxed">
            Request permanent removal of your account and data.
          </span>
        </Link>
      </section>

      {/* Search + FAQ */}
      <section id="faq" className="scroll-mt-24 space-y-5">
        <div className="glass p-4 sm:p-5 space-y-3">
          <label
            htmlFor="faq-search"
            className="text-xs font-bold uppercase tracking-wider text-muted"
          >
            Search the help centre
          </label>
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “RSVP”, “co-host”, “delete account”…"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-border bg-canvas text-foreground placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-focus/40"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted">
            <span aria-live="polite">
              {q
                ? `${totalMatches} answer${totalMatches === 1 ? '' : 's'} for “${query}”`
                : 'Browse the categories below'}
            </span>
            {totalMatches > 0 && (
              <button
                type="button"
                onClick={expandAll}
                className="rounded-full border border-border px-3 py-1.5 font-semibold text-foreground hover:border-foreground transition-colors"
              >
                {anyOpen ? 'Collapse all' : 'Expand all'}
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="glass p-8 text-center">
            <p className="text-sm font-bold text-foreground">No answers match “{query}”.</p>
            <p className="mt-2 text-xs text-muted leading-relaxed">
              Try different words, or ask us directly — support tickets are answered by a human.
            </p>
            <Link
              href="/support"
              className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-ink text-paper text-xs font-bold hover:opacity-90 transition-opacity"
            >
              Contact support
            </Link>
          </div>
        )}

        {filtered.map((cat) => (
          <div key={cat.id} className="space-y-2">
            <div className="pt-2">
              <h2 className="text-lg font-serif font-bold text-foreground">{cat.title}</h2>
              <p className="text-xs text-muted">{cat.blurb}</p>
            </div>
            {cat.faqs.map((faq) => {
              const isOpen = Boolean(open[faq.q]);
              return (
                <div key={faq.q} className="glass overflow-hidden">
                  <h3>
                    <button
                      type="button"
                      onClick={() => toggle(faq.q)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${cat.id}-${faq.q.replace(/\W+/g, '-')}`}
                      className="w-full flex items-center justify-between gap-3 text-left px-5 py-4 min-h-[44px] hover:bg-canvas transition-colors"
                    >
                      <span className="text-sm font-bold text-foreground leading-snug">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-muted transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${cat.id}-${faq.q.replace(/\W+/g, '-')}`}
                      className="px-5 pb-4 text-sm text-muted leading-relaxed"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        <div className="glass p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-foreground">Still stuck?</p>
            <p className="mt-1 text-xs text-muted leading-relaxed">
              Email <a className="underline underline-offset-2" href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>{' '}
              or open a ticket — we reply from the inviteo brand, never from a personal address.
            </p>
          </div>
          <Link
            href="/support"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-ink text-paper text-xs font-bold hover:opacity-90 transition-opacity shrink-0"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Open a ticket
          </Link>
        </div>
      </section>
    </LegalShell>
  );
}
