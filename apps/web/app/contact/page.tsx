import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/support/ContactForm';
import { LEGAL_CONFIG } from '@/lib/legalConfig';
import { LifeBuoy, Wrench, Handshake, ClipboardList, ArrowRight } from 'lucide-react';

const siteUrl = 'https://www.inviteo.me';
const canonical = `${siteUrl}/contact`;

export const metadata: Metadata = {
  title: 'Contact inviteo — Event Invitation Help and Support',
  description:
    'Get help with inviteo invitations, RSVPs and technical issues, or talk to us about partnerships. Send a message and receive a confirmation with a reference ID.',
  alternates: { canonical },
  openGraph: {
    title: 'Contact inviteo — Event Invitation Help and Support',
    description:
      'Get help with inviteo invitations, RSVPs and technical issues, or talk to us about partnerships. Send a message and receive a confirmation with a reference ID.',
    url: canonical,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${siteUrl}/images/og/inviteo-og.png`, width: 1200, height: 630, alt: 'inviteo — bring people together' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact inviteo — Event Invitation Help and Support',
    description:
      'Get help with inviteo invitations, RSVPs and technical issues, or talk to us about partnerships. Send a message and receive a confirmation with a reference ID.',
    images: [`${siteUrl}/images/og/inviteo-og.png`],
  },
};

const SUPPORT_AREAS = [
  {
    icon: LifeBuoy,
    title: 'General Support',
    copy: 'Questions about using inviteo — creating an invitation, sharing your event link, reading your guest list or changing event settings.',
    hint: 'Tell us what you were trying to do and what you expected to happen.',
  },
  {
    icon: Wrench,
    title: 'Technical Issues',
    copy: 'An invitation that won\u2019t load, an RSVP that errors, or a problem in a particular browser. Help us reproduce it and we can fix it faster.',
    hint: 'Include the event link (if any), the browser and device, and the exact error message.',
  },
  {
    icon: Handshake,
    title: 'Business and Partnerships',
    copy: 'Collaborations, integrations and other business enquiries. We read every message and reply to genuine opportunities.',
    hint: 'Tell us who you are, what you\u2019re proposing and how inviteo fits into it.',
  },
];

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12">
      <header className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
          ✶ Contact
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight leading-[1.08]">
          How can we help?
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          Send us a message and it lands in our support queue with a reference ID, so we can
          follow up properly. Every reply comes from the inviteo brand — never from a personal
          address.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
        <ContactForm />

        <aside className="space-y-4">
          <div className="glass p-5 space-y-3">
            <ClipboardList className="w-5 h-5" aria-hidden="true" />
            <p className="text-sm font-bold">What to include</p>
            <ul className="list-disc pl-4 text-xs text-muted space-y-1.5 leading-relaxed">
              <li>The event link, if your question is about a specific invitation.</li>
              <li>What you were doing when the problem happened.</li>
              <li>Your browser and device (phone model, desktop, etc.).</li>
              <li>Any error message you saw — a screenshot helps.</li>
            </ul>
          </div>
          <div className="glass p-5 space-y-3">
            <p className="text-sm font-bold">Faster answers</p>
            <p className="text-xs text-muted leading-relaxed">
              Many questions — RSVPs, reminders, deleting events — are answered in the{' '}
              <Link href="/#faq" className="underline underline-offset-2 hover:text-foreground">
                FAQ
              </Link>{' '}
              and the{' '}
              <Link href="/help" className="underline underline-offset-2 hover:text-foreground">
                Help Centre
              </Link>
              .
            </p>
            <Link
              href="/help"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-border text-xs font-bold hover:border-foreground transition-colors"
            >
              Browse the Help Centre
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="glass p-5 space-y-3">
            <p className="text-sm font-bold">Prefer email?</p>
            <p className="text-xs text-muted leading-relaxed">
              Write to{' '}
              <a
                className="underline underline-offset-2 hover:text-foreground"
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
              >
                {LEGAL_CONFIG.contactEmail}
              </a>{' '}
              — the same queue receives it. For urgent safety issues, use the{' '}
              <Link className="underline underline-offset-2 hover:text-foreground" href="/report">
                Report abuse
              </Link>{' '}
              form instead.
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-14" aria-labelledby="support-areas-title">
        <h2 id="support-areas-title" className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
          What we can help with
        </h2>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {SUPPORT_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <div key={area.title} className="glass p-5">
                <Icon className="w-5 h-5" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-bold">{area.title}</h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">{area.copy}</p>
                <p className="mt-2 text-xs text-muted leading-relaxed">
                  <strong className="font-semibold text-foreground">Tip:</strong> {area.hint}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
