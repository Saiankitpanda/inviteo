import type { Metadata } from 'next';
import Link from 'next/link';
import { Palette, ListChecks, Share2, Lock, Users, GraduationCap, Briefcase, HeartHandshake, CalendarDays, Sparkles, ShieldCheck, Accessibility, MessageSquareText, ArrowRight } from 'lucide-react';
import { ProductIntroduction } from '@/components/marketing/ProductIntroduction';
import { PlatformFeatures } from '@/components/marketing/PlatformFeatures';
import { WhyInviteo } from '@/components/marketing/WhyInviteo';
import { EventUseCases } from '@/components/marketing/EventUseCases';
import { ProductExamples } from '@/components/marketing/ProductExamples';
import { EventPlanningResources } from '@/components/marketing/EventPlanningResources';

const siteUrl = 'https://www.inviteo.me';
const canonical = `${siteUrl}/about`;

export const metadata: Metadata = {
  title: 'About inviteo — Bringing People Together Through Events',
  description:
    'Learn what inviteo is, why it was built and how it works — its invitation features, use cases, sample invitations and practical event-planning resources.',
  alternates: { canonical },
  openGraph: {
    title: 'About inviteo — Bringing People Together Through Events',
    description:
      'Learn what inviteo is, why it was built and how it works — its invitation features, use cases, sample invitations and practical event-planning resources.',
    url: canonical,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${siteUrl}/images/og/inviteo-og.png`, width: 1200, height: 630, alt: 'inviteo — bring people together' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About inviteo — Bringing People Together Through Events',
    description:
      'Learn what inviteo is, why it was built and how it works — its invitation features, use cases, sample invitations and practical event-planning resources.',
    images: [`${siteUrl}/images/og/inviteo-og.png`],
  },
};

export default function AboutPage() {
  return (
    <>
      <div className="max-w-5xl mx-auto py-8 sm:py-12">
        <header className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
            ✶ About
          </p>
          <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight leading-[1.08]">
            About inviteo
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
            A digital invitation and RSVP platform that keeps the details, the responses and the
            conversation around an event in one place.
          </p>
        </header>

        <div className="mt-10 space-y-12">
          {/* 1. About inviteo */}
          <section aria-labelledby="about-inviteo">
            <h2 id="about-inviteo" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              What inviteo is
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
              inviteo is a web-based platform for creating digital event invitations, collecting
              RSVPs and keeping guests informed. It serves anyone who organizes a gathering — from a
              birthday dinner to a wedding week or an office offsite — and everyone they invite. The
              problem it exists to solve is simple: event details scattered across group chats,
              forwarded messages and half-answered texts, with no reliable way to know who is
              actually coming.
            </p>
          </section>

          {/* 2. Our story */}
          <section aria-labelledby="our-story">
            <h2 id="our-story" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              Our story
            </h2>
            <div className="mt-3 space-y-4 text-sm sm:text-base text-muted leading-relaxed">
              <p>
                Every celebration starts with the same problem: telling people when and where, then
                finding out who can make it. For most of us, that means a group chat that quickly
                buries the address under forty messages, a handful of separately messaged people,
                and a notepad tally that is out of date by the evening. Traditional printed
                invitations look lovely but tell you nothing about attendance — and the replies
                trickle back through every channel except the one you are watching.
              </p>
              <p>
                inviteo began from the idea that the invitation itself should do the coordinating.
                Instead of separating the design of an invitation from the management of the guest
                list, we combined them: a beautiful, personal invitation page that also collects
                responses, tracks who is coming and keeps updates attached to the event — not to a
                scrolling thread. The page is the record, and everyone sees the same version.
              </p>
              <p>
                Our approach to hosting is to remove steps rather than add features. Guests should
                never install anything, learn a new app or remember another password. Hosts should
                spend their energy on the celebration, not on chasing replies. Everything inviteo
                does — themes, one-link sharing, RSVPs, reminders, event rooms — exists to make that
                specific job easier, and nothing else.
              </p>
            </div>
          </section>

          {/* 3. Our mission */}
          <section aria-labelledby="our-mission">
            <h2 id="our-mission" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              Our mission
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
              inviteo&apos;s mission is to make meaningful gatherings easier to organize through
              thoughtful digital tools — so that the work of bringing people together feels smaller
              than the joy of being together. Three principles guide how we build:
            </p>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-base font-bold">Simplicity</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Every screen should explain itself. Creating an event follows one short path —
                  essentials, style, publish — with a live preview of the invitation beside it.
                </p>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  For guests, simplicity means the response is one tap: open the link, choose Going
                  or Can&apos;t make it, done. If a feature would make hosting more complicated
                  rather than less, it does not ship.
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold">Connection</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  An invitation is a message from one person to their people. Themes, fonts and
                  cover art exist so that message feels like the host — a wedding does not look like
                  a corporate offsite unless the host wants it to.
                </p>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Connection continues after the RSVP: event rooms, announcements and photo albums
                  keep guests part of the occasion before it happens and after it ends.
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold">Reliability</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Hosts plan food, seating and budgets from the responses they receive, so counts
                  must be trustworthy. Responses are recorded per guest and totals update from
                  those records, not from loose estimates.
                </p>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Reliability also means honesty: the invitation page shows what the host actually
                  set — time, venue, rules — and when something changes, everyone sees the same
                  updated page.
                </p>
              </div>
            </div>
          </section>

          {/* 4. What we offer */}
          <section aria-labelledby="what-we-offer">
            <h2 id="what-we-offer" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              What we offer
            </h2>
            <div className="mt-4 space-y-4">
              {[
                {
                  icon: Palette,
                  title: 'Designed invitation pages',
                  copy: 'A studio of occasion themes, each customizable with fonts, background effects, cover art and accent colours — previewed live in 3D as you build.',
                },
                {
                  icon: ListChecks,
                  title: 'RSVP tracking with a real guest list',
                  copy: 'Going, Maybe and Can\u2019t make it, plus-ones and your own questions — collected per guest and summarized into headcounts you can plan from.',
                },
                {
                  icon: Share2,
                  title: 'One-link sharing',
                  copy: 'A single link, a QR code, WhatsApp and copy actions — plus calendar links and an .ics download so the event lands in guests\u2019 calendars.',
                },
                {
                  icon: Lock,
                  title: 'Privacy built in',
                  copy: 'Unlisted links, optional passwords, hidden venue details until RSVP, and guest contact information visible only to the host.',
                },
                {
                  icon: MessageSquareText,
                  title: 'Updates and reminders',
                  copy: 'Announcements in the event room and scheduled reminders for everyone or only the guests who have not responded yet.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <span className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl border border-border bg-surface">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold leading-snug">{item.title}</h3>
                      <p className="mt-1 text-sm text-muted leading-relaxed">{item.copy}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. Who we serve */}
          <section aria-labelledby="who-we-serve">
            <h2 id="who-we-serve" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              Who we serve
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
              {[
                {
                  icon: HeartHandshake,
                  title: 'Individuals and families',
                  copy: 'Birthdays, anniversaries, baby showers and family gatherings — one page the whole family can reopen for the address, the time and the plan.',
                },
                {
                  icon: GraduationCap,
                  title: 'Students and college communities',
                  copy: 'Fests, reunions and batch meetups where dozens of people need the same date, the same directions and a way to see who else is coming.',
                },
                {
                  icon: Briefcase,
                  title: 'Small businesses',
                  copy: 'Studio openings, workshops and customer evenings that need a professional invitation and a dependable headcount.',
                },
                {
                  icon: Users,
                  title: 'Event planners',
                  copy: 'A lightweight coordination layer for planners juggling several gatherings — responses, guest lists and updates per event, without extra software.',
                },
                {
                  icon: CalendarDays,
                  title: 'Professional teams',
                  copy: 'Offsites, town halls and team dinners where one posted link replaces a thread of calendar invites and &ldquo;who&rsquo;s coming?&rdquo; messages.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-xl border border-border bg-surface">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold leading-snug">{item.title}</h3>
                      <p className="mt-1 text-sm text-muted leading-relaxed">{item.copy}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6. Our values */}
          <section aria-labelledby="our-values">
            <h2 id="our-values" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              Our values
            </h2>
            <div className="mt-4 space-y-8">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Respect for user privacy',
                  p1: 'inviteo collects only what the product needs to do its job: sign-in identity, event content, RSVP records and collaboration content. Invitations are unlisted by default, and guest contact details are never exposed on public invitation pages.',
                  p2: 'We treat hosting as a trust relationship between the host and their guests. Privacy controls — passwords, hidden addresses, restricted guest details — are product features, not afterthoughts, and we document our data practices plainly in the Privacy Policy.',
                },
                {
                  icon: Sparkles,
                  title: 'Thoughtful design',
                  p1: 'Design at inviteo means clarity first: readable details, obvious next steps and invitations that look like the celebration they describe. Every screen is tested on phones before it is tested on anything else, because that is where invitations are opened.',
                  p2: 'We keep the interface calm — no misleading badges, no decorative noise around the moment that matters. If something can be one tap instead of three, we make it one tap.',
                },
                {
                  icon: Accessibility,
                  title: 'Accessible event coordination',
                  p1: 'A tool for bringing people together has to work for everyone, so inviteo targets WCAG 2.2 AA: visible keyboard focus, labelled forms, readable contrast and touch targets sized for real fingers.',
                  p2: 'Accessibility also means practicality: guests respond from any browser without installing an app, hosts can use the product in English or Hindi, and motion-heavy effects respect reduced-motion preferences.',
                },
                {
                  icon: MessageSquareText,
                  title: 'Honest and dependable communication',
                  p1: 'The product tells the truth. The invitation shows the details the host actually set; counts come from recorded responses; and when a feature is not available somewhere, the interface says so instead of pretending.',
                  p2: 'That same honesty applies to how inviteo talks about itself — no inflated numbers, no invented testimonials, and support replies through official channels.',
                },
              ].map((value) => {
                const Icon = value.icon;
                return (
                  <div key={value.title} className="flex items-start gap-4">
                    <span className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl border border-border bg-surface">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold leading-snug">{value.title}</h3>
                      <p className="mt-1.5 text-sm text-muted leading-relaxed">{value.p1}</p>
                      <p className="mt-1.5 text-sm text-muted leading-relaxed">{value.p2}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 7. The people behind inviteo */}
          <section aria-labelledby="the-people">
            <h2 id="the-people" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
              The people behind inviteo
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
              inviteo is an independent product, built and operated as the inviteo brand. The team
              communicates with users through the brand and the official support channels — never
              through personal profiles. Team member profiles are published here only when each
              person has chosen to appear, with their own words; at the moment, no profiles are
              published.
            </p>
          </section>
        </div>
      </div>

      {/* Publisher content (owner decision 2026-12-10: moved from the homepage
          to About so the homepage stays the original product showcase). */}
      <ProductIntroduction />
      <PlatformFeatures />
      <WhyInviteo />
      <EventUseCases />
      <ProductExamples />
      <EventPlanningResources />

      {/* Final CTA */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <section className="rounded-3xl bg-ink text-paper p-8 sm:p-10 text-center" aria-labelledby="about-cta">
          <h2 id="about-cta" className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
            Start creating your events today
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#878787] leading-relaxed max-w-xl mx-auto">
            Pick a theme, add your details and share one link — free, with no app for your guests
            to install.
          </p>
          <Link
            href="/app/events/new"
            className="mt-6 inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-xl bg-lime text-ink text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Create an Invitation
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}
