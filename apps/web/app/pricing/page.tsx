'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Sparkles, Users, Building2, ArrowRight } from 'lucide-react';

const FAQS = [
  {
    q: 'Is inviteo really free?',
    a: 'Yes. Creating invitations, collecting RSVPs, event rooms, reminders and photo albums are free for hosts and guests today — no trial, no card, no time limit. Paid plans will only ever be optional.',
  },
  {
    q: 'Why are Pro and Teams marked “Coming soon”?',
    a: 'We\u2019re being honest instead of inventing prices. Those plans are on the roadmap for hosts who want more power; the features listed are planned and may change. We\u2019ll announce real pricing when the plans actually exist.',
  },
  {
    q: 'What stays free forever?',
    a: 'The core promise: beautiful invitations, RSVPs, guest management, and the guest experience (no app, no account hassle). We may add optional paid plans, but we won\u2019t lock invitations or RSVPs behind a paywall.',
  },
  {
    q: 'Will there be ads?',
    a: 'Any future advertising will be clearly labelled and consent-aware, and it will never appear inside private invitations or the guest RSVP flow.',
  },
  {
    q: 'I\u2019m an event organiser or business. Can I talk to someone?',
    a: 'Yes — contact support with what you need. We\u2019re shaping the Teams plan around real organisers.',
  },
];

const FREE_FEATURES = [
  'Unlimited invitations and RSVPs',
  'Theme studio with curated templates',
  'Guest list, counts and filters',
  'Password protection & hidden venue',
  'Scheduled reminders',
  'Co-hosts and roles',
  'Event rooms, polls and photo albums',
  'QR, WhatsApp share and calendar (.ics)',
  'Google Drive albums & Meet links',
  'English & Hindi, light/dark, 4 accents',
];

const PRO_FEATURES = [
  'Everything in Free',
  'Advanced RSVP analytics',
  'Custom invite link vanity names',
  'Priority support',
  'Rich media covers & larger uploads',
  'Early access to new features',
];

const TEAMS_FEATURES = [
  'Everything in Pro',
  'Shared workspaces for organisers',
  'Multi-host event portfolios',
  'Bulk guest management',
  'Exportable reports',
  'Dedicated onboarding',
];

export default function PricingPage() {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12">
      <header className="max-w-2xl mx-auto text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
          ✶ Pricing
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-[1.08]">
          Free today. Fair tomorrow.
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          Every invitation, RSVP and event room is free right now — for hosts and guests. Optional
          paid plans are on the roadmap, clearly marked, with no invented prices.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2">
          <Link
            href="/app/events/new"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-xl bg-ink text-paper text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Create an invitation — free <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/sample"
            className="inline-flex items-center justify-center min-h-[44px] px-4 text-sm font-semibold text-foreground underline underline-offset-4 hover:text-muted transition-colors"
          >
            See a sample invite
          </Link>
        </div>
      </header>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Free — available now */}
        <div className="relative glass p-6 flex flex-col border-foreground">
          <span className="absolute -top-3 left-6 rounded-full bg-lime px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
            Available now
          </span>
          <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" aria-hidden="true" /> Free
          </p>
          <p className="mt-4 text-4xl font-bold tracking-tight text-foreground">₹0</p>
          <p className="text-xs text-muted">for hosts and guests, always</p>
          <p className="mt-4 text-xs text-muted leading-relaxed">
            Everything you need to invite people and keep track of who&apos;s coming.
          </p>
          <ul className="mt-5 space-y-2.5 flex-1">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-xs text-foreground leading-snug">
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <Link
            href="/app/events/new"
            className="mt-6 inline-flex items-center justify-center min-h-[44px] w-full rounded-xl bg-lime text-ink text-xs font-bold hover:opacity-90 transition-opacity"
          >
            Start for free
          </Link>
        </div>

        {/* Pro — coming soon */}
        <div className="glass p-6 flex flex-col opacity-90">
          <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Users className="w-4 h-4" aria-hidden="true" /> Pro
          </p>
          <p className="mt-4 text-4xl font-bold tracking-tight text-foreground">
            <span className="text-muted">Soon</span>
          </p>
          <p className="text-xs text-muted">for hosts who want more power</p>
          <p className="mt-4 text-xs text-muted leading-relaxed">
            A roadmap plan — features are planned and may change. We&apos;ll publish real pricing
            when it ships.
          </p>
          <ul className="mt-5 space-y-2.5 flex-1">
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-xs text-muted leading-snug">
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <span className="mt-6 inline-flex items-center justify-center min-h-[44px] w-full rounded-xl border border-border text-xs font-bold text-muted">
            Coming soon
          </span>
        </div>

        {/* Teams — coming soon */}
        <div className="glass p-6 flex flex-col opacity-90">
          <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Building2 className="w-4 h-4" aria-hidden="true" /> Teams
          </p>
          <p className="mt-4 text-4xl font-bold tracking-tight text-foreground">
            <span className="text-muted">Soon</span>
          </p>
          <p className="text-xs text-muted">for organisers & businesses</p>
          <p className="mt-4 text-xs text-muted leading-relaxed">
            Built for people who run events regularly — being shaped with real organisers today.
          </p>
          <ul className="mt-5 space-y-2.5 flex-1">
            {TEAMS_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-xs text-muted leading-snug">
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <Link
            href="/support"
            className="mt-6 inline-flex items-center justify-center min-h-[44px] w-full rounded-xl border border-border text-xs font-bold text-foreground hover:border-foreground transition-colors"
          >
            Tell us what you need
          </Link>
        </div>
      </div>

      {/* Honesty note */}
      <p className="mt-6 text-center text-xs text-muted max-w-xl mx-auto leading-relaxed">
        No credit card. No trial countdown. No fake price tags — when a plan ships, its price is
        real and explained. This page will always show exactly what is free and what is not.
      </p>

      {/* Comparison table */}
      <section className="mt-14" aria-labelledby="compare-title">
        <h2 id="compare-title" className="text-xl sm:text-2xl font-serif font-bold text-foreground text-center">
          Free today vs. Pro on the roadmap
        </h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-xs sm:text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-border bg-canvas">
                <th scope="col" className="px-4 py-3 font-semibold text-foreground">Feature</th>
                <th scope="col" className="px-4 py-3 font-semibold text-foreground">Free (now)</th>
                <th scope="col" className="px-4 py-3 font-semibold text-muted">Pro (planned)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Invitations & RSVPs', true, true],
                ['Themes, fonts & effects', true, true],
                ['Guest list & filters', true, true],
                ['Reminders & co-hosts', true, true],
                ['Event rooms, polls, albums', true, true],
                ['Password protection', true, true],
                ['Advanced RSVP analytics', false, true],
                ['Custom invite link names', false, true],
                ['Priority support', false, true],
                ['Early access to new features', false, true],
              ].map(([label, free, pro]) => (
                <tr key={label as string} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground font-medium">{label as string}</td>
                  <td className="px-4 py-3">
                    {free ? (
                      <span className="inline-flex items-center gap-1.5 text-success font-semibold">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" /> Included
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {pro ? (
                      <span className="inline-flex items-center gap-1.5 text-muted font-semibold">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" /> Planned
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14" aria-labelledby="pricing-faq-title">
        <h2 id="pricing-faq-title" className="text-xl sm:text-2xl font-serif font-bold text-foreground text-center">
          Questions, answered honestly
        </h2>
        <div className="mt-6 max-w-2xl mx-auto space-y-2">
          {FAQS.map((faq) => {
            const isOpen = Boolean(open[faq.q]);
            return (
              <div key={faq.q} className="glass overflow-hidden">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen((prev) => ({ ...prev, [faq.q]: !prev[faq.q] }))}
                    aria-expanded={isOpen}
                    aria-controls={`price-faq-${faq.q.replace(/\W+/g, '-')}`}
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
                    id={`price-faq-${faq.q.replace(/\W+/g, '-')}`}
                    className="px-5 pb-4 text-sm text-muted leading-relaxed"
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
