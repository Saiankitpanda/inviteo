import React from 'react';
import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

const siteUrl = 'https://www.inviteo.me';
const canonical = `${siteUrl}/privacy-policy`;

export const metadata: Metadata = {
  title: 'Privacy Policy — How inviteo Handles Your Information',
  description:
    'Read how inviteo collects, uses, shares and protects your information when you create invitations, RSVP and collaborate on events — and the rights you have over your data.',
  alternates: { canonical },
  openGraph: {
    title: 'Privacy Policy — How inviteo Handles Your Information',
    description:
      'Read how inviteo collects, uses, shares and protects your information when you create invitations, RSVP and collaborate on events.',
    url: canonical,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${siteUrl}/images/og/inviteo-og.png`, width: 1200, height: 630, alt: 'inviteo — bring people together' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy — How inviteo Handles Your Information',
    description:
      'Read how inviteo collects, uses, shares and protects your information when you create invitations, RSVP and collaborate on events.',
    images: [`${siteUrl}/images/og/inviteo-og.png`],
  },
};

const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'what-we-collect', label: 'What we collect' },
  { id: 'how-we-use', label: 'How we use it' },
  { id: 'legal-bases', label: 'Legal bases' },
  { id: 'sharing', label: 'How we share' },
  { id: 'retention', label: 'Retention' },
  { id: 'cookies', label: 'Cookies & tracking' },
  { id: 'your-rights', label: 'Your rights' },
  { id: 'children', label: 'Children' },
  { id: 'third-party', label: 'Third-party services' },
  { id: 'security', label: 'Security' },
  { id: 'international', label: 'Transfers' },
  { id: 'changes', label: 'Changes' },
  { id: 'contact', label: 'Contact' },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalShell
      kicker="Privacy Policy"
      title="Your privacy, kept simple."
      lead={`This policy explains what ${LEGAL_CONFIG.brandName} collects, why we collect it, and the choices you have. We build invitations, not surveillance — our data collection is limited to what the product needs.`}
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/terms', label: 'Terms of Service', hint: 'The rules for using inviteo.' },
        { href: '/cookie-policy', label: 'Cookie Policy', hint: 'Which cookies and storage inviteo uses.' },
        { href: '/legal/guidelines', label: 'Community Guidelines', hint: 'What stays respectful and safe.' },
        { href: '/account/delete', label: 'Delete your account', hint: 'Remove your account and personal data.' },
        { href: '/report', label: 'Report abuse', hint: 'Flag unsafe invitations or behaviour.' },
        { href: '/contact', label: 'Contact us', hint: 'Privacy questions and data requests.' },
      ]}
    >
      <LegalSection id="introduction" title="Introduction and scope">
        <p>
          {LEGAL_CONFIG.brandName} (&ldquo;inviteo&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is
          an event-invitation platform. Hosts create invitations and manage guests; guests open a
          link, RSVP and take part in event spaces. This policy covers the data we process to make
          that work — through our website, our services and your interactions with invitations you
          receive.
        </p>
        <p>
          This policy applies to hosts who create invitations, guests who respond to them, and
          visitors who browse the public pages. It explains what we collect, why, who we share it
          with, how long we keep it, and the rights you have. We collect the minimum information
          needed to deliver invitations, record RSVPs and run collaborative event features. We do
          not sell personal information, and we do not place advertising trackers inside private
          invitations or the guest RSVP flow.
        </p>
        <p>
          Information provided by hosts and information provided directly by guests are different
          things. When a host writes event details or stores guest contact information, that is
          the host&apos;s content, used to run their event. When you respond to an invitation or
          contact support, that information comes directly from you.
        </p>
      </LegalSection>

      <LegalSection id="what-we-collect" title="Information we collect">
        <ul>
          <li>
            <strong>Account information</strong> — when you sign in with Google or phone, we store
            the identifier provided by the sign-in provider (such as your Google user ID or phone
            number), your display name and profile photo, if you choose one.
          </li>
          <li>
            <strong>Event information</strong> — titles, descriptions, dates, locations, venues,
            covers, themes, capacity and privacy settings you create as a host.
          </li>
          <li>
            <strong>Guest and RSVP information</strong> — when someone responds to your invitation
            we store their name, response (going / maybe / declined), plus-one counts and any
            answers to questions you ask on the invitation. Hosts may also store contact details
            for their guests; those are restricted to the host and never exposed in public
            invitation pages.
          </li>
          <li>
            <strong>Collaboration content</strong> — messages, reactions, polls, announcements and
            photos shared in event rooms, albums and related features.
          </li>
          <li>
            <strong>Usage data and analytics</strong> — basic technical data such as browser type,
            approximate usage patterns and error reports, used to keep the service reliable. Our
            analytics events are generic and never include event names, guest names, contact
            details or message contents.
          </li>
          <li>
            <strong>Device and browser information</strong> — information your browser sends with
            requests, such as device type, operating system and language, used for compatibility
            and security.
          </li>
          <li>
            <strong>Support communications</strong> — messages you send through our contact form or
            support desk, including abuse reports and privacy requests.
          </li>
        </ul>
        <p>
          We do not ask for sensitive information such as government IDs, financial details or
          precise location, and our forms never request account passwords or authentication
          tokens.
        </p>
      </LegalSection>

      <LegalSection id="how-we-use" title="How we use information">
        <ul>
          <li>To create, deliver and manage invitations and their links.</li>
          <li>To record RSVPs accurately and show hosts who is coming.</li>
          <li>To run event features: rooms, polls, reminders, albums and guest tools.</li>
          <li>To authenticate you and keep your account secure.</li>
          <li>To respond to support tickets, abuse reports and privacy requests.</li>
          <li>To improve performance, fix defects and prevent misuse or fraud.</li>
          <li>To send transactional messages you expect — never marketing without your consent.</li>
          <li>To operate advertising, only on public content pages and only where advertising is
            enabled — never inside invitations, RSVP flows or private event content.</li>
        </ul>
      </LegalSection>

      <LegalSection id="legal-bases" title="Legal bases for processing">
        <p>We process personal information on these grounds:</p>
        <ul>
          <li>
            <strong>Performance of a contract</strong> — creating events, recording RSVPs and
            running features you ask for.
          </li>
          <li>
            <strong>Legitimate interests</strong> — keeping the platform secure, preventing abuse,
            and improving the service, balanced against your rights.
          </li>
          <li>
            <strong>Consent</strong> — where required, such as optional features or analytics,
            which you may withdraw at any time.
          </li>
          <li>
            <strong>Legal obligations</strong> — responding to lawful requests and keeping records
            we are required to keep.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="sharing" title="How we share information">
        <ul>
          <li>
            <strong>Other participants</strong> — invitation details, RSVP responses and event-room
            content are visible to the people the host invites, according to the host&apos;s
            privacy settings.
          </li>
          <li>
            <strong>Event hosts</strong> — the responses and answers you submit as a guest are
            visible to the host of that event, and co-hosts the host has granted access to.
          </li>
          <li>
            <strong>Service providers</strong> — we use infrastructure and authentication providers
            (including Google Firebase for hosting, authentication and storage, and Vercel for
            hosting). They process data only on our instructions under contractual safeguards.
            Details are in the Third-party services section.
          </li>
          <li>
            <strong>Legal and safety</strong> — we may disclose information when required by law,
            to protect rights and safety, or to enforce our Terms and Community Guidelines.
          </li>
        </ul>
        <p>
          We do not sell personal information. We do not share guest lists with advertisers or data
          brokers.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="Data retention">
        <p>
          We keep data only as long as it is needed for the purposes above. Event content stays
          with the event; RSVP records stay while the host needs them. When an account is deleted,
          we remove or anonymise personal information in line with our deletion process — subject
          to limited retention where the law requires it (such as security records) or where
          deletion would affect backups, which are retained on a limited schedule and removed in
          the ordinary course.
        </p>
        <p>
          Hosts may delete events at any time. Deleting an event removes its invitations, guest
          records and associated rooms and albums. Support tickets are kept for as long as needed
          to resolve the enquiry and to defend against abuse.
        </p>
        <p>
          You can ask us to delete your account and personal information through the{' '}
          <a href="/account/delete">account deletion page</a> or by contacting us.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies and tracking technologies">
        <p>
          We use strictly necessary cookies and local storage for sign-in sessions, your theme and
          language preferences, and password-protected invitation unlock tokens. Full details —
          including the cookie table — are in our{' '}
          <a href="/cookie-policy">Cookie Policy</a>.
        </p>
        <p>
          <strong>Advertising technologies.</strong> inviteo does not currently serve advertising
          cookies. If advertising is enabled on public content pages, Google AdSense may use
          cookies, web beacons, IP addresses and other identifiers to serve and measure ads —
          including personalized advertising where applicable consent has been obtained. Google
          and its partners may use those identifiers to show you ads based on your visits to this
          and other websites. You can review and control how Google uses information for
          advertising at{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
            policies.google.com/technologies/partner-sites
          </a>{' '}
          and manage your ad personalization at{' '}
          <a href="https://myadcenter.google.com/" rel="noopener noreferrer" target="_blank">
            myadcenter.google.com
          </a>
          .
        </p>
        <p>
          Where advertising or optional analytics are subject to consent requirements (for
          example in the EEA, UK and Switzerland), those technologies are not set or read until
          valid consent is collected through the consent mechanism we operate.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title="Your privacy rights">
        <p>Depending on where you live, your rights may include:</p>
        <ul>
          <li>
            <strong>Access</strong> — ask what personal information we hold about you.
          </li>
          <li>
            <strong>Correction</strong> — fix inaccurate information (you can edit most profile and
            event data yourself in the app).
          </li>
          <li>
            <strong>Deletion</strong> — delete your account and personal information, including
            individual events and guest records you created.
          </li>
          <li>
            <strong>Data portability</strong> — receive the data you provided in a structured
            format.
          </li>
          <li>
            <strong>Restriction and objection</strong> — ask us to limit or stop processing in
            specific situations.
          </li>
          <li>
            <strong>Withdrawal of consent</strong> — for any processing based on consent, at any
            time.
          </li>
        </ul>
        <p>
          For individuals in the EEA and UK, these rights reflect the GDPR/UK GDPR; we honour the
          substance of these rights for all users where applicable law provides them. To exercise
          any of them, use the account-deletion page or email{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>. We
          verify requests to protect your account and respond within the timelines required by
          law.
        </p>
      </LegalSection>

      <LegalSection id="children" title="Children&apos;s privacy">
        <p>
          {LEGAL_CONFIG.brandName} is not directed to children under 13 (or the applicable minimum
          age in your country, where it is higher). We do not knowingly collect personal
          information from children without verifiable parental consent. If you believe a child
          has provided us personal information, contact us and we will remove it.
        </p>
      </LegalSection>

      <LegalSection id="third-party" title="Third-party services">
        <p>The services below actually process data as part of inviteo:</p>
        <ul>
          <li>
            <strong>Google Firebase</strong> (Google LLC) — authentication, database and storage
            infrastructure.{' '}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">
              Privacy Policy
            </a>
          </li>
          <li>
            <strong>Google sign-in, Drive, Meet and Calendar</strong> (Google LLC) — features you
            opt into when you sign in with Google or generate albums, meeting links or calendar
            entries.{' '}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">
              Privacy Policy
            </a>
          </li>
          <li>
            <strong>Vercel</strong> (Vercel Inc.) — website hosting and delivery, including
            first-party performance analytics.{' '}
            <a href="https://vercel.com/legal/privacy-policy" rel="noopener noreferrer" target="_blank">
              Privacy Policy
            </a>
          </li>
          <li>
            <strong>Google AdSense</strong> (Google LLC) — advertising technology, only if and when
            advertising is enabled on public content pages.{' '}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">
              Privacy Policy
            </a>
          </li>
        </ul>
        <p>
          We do not list services simply because they are commonly used — this list reflects the
          providers configured for inviteo at the time of writing.
        </p>
      </LegalSection>

      <LegalSection id="security" title="Security measures">
        <p>
          We apply industry-standard safeguards: encrypted transport (HTTPS), scoped access
          controls, hashed invitation tokens, server-side checks for privileged actions, and rate
          limiting on public endpoints. Unlisted invitations are served with{' '}
          <code>noindex</code> directives, and invitation pages do not leak referrer information.
        </p>
        <p>
          No system is perfectly secure, and we cannot guarantee absolute security. If you believe
          your account or an invitation has been compromised, contact us immediately.
        </p>
      </LegalSection>

      <LegalSection id="international" title="International data transfers">
        <p>
          We operate through infrastructure providers that may store data in data centres in other
          countries, including the United States and India. Where data crosses borders, we rely on
          recognised safeguards such as the providers&apos; contractual commitments and standard
          contractual clauses.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to this policy">
        <p>
          We may update this policy as the product evolves. Each version is identified by the
          &ldquo;Last updated&rdquo; date at the top of this page. When we make material changes,
          we update that date and, where appropriate, notify you in the app. Continued use after a
          change means you accept the updated policy.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact information">
        <p>
          Questions about this policy or your data:{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
        <p>
          Entity: {LEGAL_CONFIG.legalEntityName}. Grievance Officer:{' '}
          {LEGAL_CONFIG.grievanceOfficer}.
        </p>
        <p>
          If you have a complaint about how we handle personal information, contact us first — we
          are committed to resolving it fairly. You also have the right to lodge a complaint with
          the applicable data-protection authority in your jurisdiction.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
