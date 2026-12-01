import React from 'react';
import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export const metadata: Metadata = {
  title: 'Privacy Policy — inviteo',
  description:
    'How inviteo collects, uses and protects your information when you create invitations, RSVP and collaborate on events.',
};

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'what-we-collect', label: 'What we collect' },
  { id: 'how-we-use', label: 'How we use it' },
  { id: 'legal-bases', label: 'Legal bases' },
  { id: 'sharing', label: 'Sharing' },
  { id: 'retention', label: 'Retention' },
  { id: 'your-rights', label: 'Your rights' },
  { id: 'children', label: 'Children' },
  { id: 'security', label: 'Security' },
  { id: 'international', label: 'Transfers' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'changes', label: 'Changes' },
  { id: 'contact', label: 'Contact' },
];

export default function PrivacyPage() {
  return (
    <LegalShell
      kicker="Privacy Policy"
      title="Your privacy, kept simple."
      lead={`This policy explains what ${LEGAL_CONFIG.brandName} collects, why we collect it, and the choices you have. We build invitations, not surveillance — our data collection is limited to what the product needs.`}
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/legal/terms', label: 'Terms & Conditions', hint: 'The rules for using inviteo.' },
        { href: '/legal/cookies', label: 'Cookie Policy', hint: 'Which cookies and storage inviteo uses.' },
        { href: '/legal/guidelines', label: 'Community Guidelines', hint: 'What stays respectful and safe.' },
        { href: '/account/delete', label: 'Delete your account', hint: 'Remove your account and personal data.' },
        { href: '/report', label: 'Report abuse', hint: 'Flag unsafe invitations or behaviour.' },
        { href: '/support', label: 'Contact support', hint: 'Privacy questions and data requests.' },
      ]}
    >
      <LegalSection id="overview" title="Overview">
        <p>
          {LEGAL_CONFIG.brandName} is an event-invitation platform. Hosts create invitations and
          manage guests; guests open a link, RSVP and take part in event spaces. This policy covers
          the data we process to make that work — through our website, our services and your
          interactions with invitations you receive.
        </p>
        <p>
          We collect the minimum information needed to deliver invitations, record RSVPs, and run
          collaborative event features. We do not sell personal information, and we do not place
          third-party advertising trackers inside private invitations or the guest RSVP flow.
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
            <strong>Event content</strong> — titles, descriptions, dates, locations, venues, covers,
            themes and settings you create as a host.
          </li>
          <li>
            <strong>Guest and RSVP data</strong> — when someone responds to your invitation we store
            their name, response (going / maybe / declined), plus-one counts and any answers to
            questions you ask on the invitation.
          </li>
          <li>
            <strong>Collaboration content</strong> — messages, reactions, polls, announcements and
            photos shared in event rooms, albums and related features.
          </li>
          <li>
            <strong>Usage and device data</strong> — basic technical data such as browser type,
            approximate usage patterns and error reports, used to keep the service reliable.
          </li>
          <li>
            <strong>Support communications</strong> — messages you send to our support desk,
            including abuse reports and privacy requests.
          </li>
        </ul>
        <p>
          Guest contact details that a host stores (such as a phone number or address added to a
          guest record) are restricted to the host and are never exposed in public invitation
          pages.
        </p>
      </LegalSection>

      <LegalSection id="how-we-use" title="How we use your information">
        <ul>
          <li>To create, deliver and manage invitations and their links.</li>
          <li>To record RSVPs accurately and show hosts who is coming.</li>
          <li>To run event features: rooms, polls, reminders, albums and guest tools.</li>
          <li>To authenticate you and keep your account secure.</li>
          <li>To respond to support tickets, abuse reports and privacy requests.</li>
          <li>To improve performance, fix defects and prevent misuse or fraud.</li>
          <li>To send transactional messages you expect — never marketing without your consent.</li>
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
            <strong>Consent</strong> — where required, such as optional features or analytics, which
            you may withdraw at any time.
          </li>
          <li>
            <strong>Legal obligations</strong> — responding to lawful requests and keeping records
            we are required to keep.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="sharing" title="Who we share information with">
        <ul>
          <li>
            <strong>Other participants</strong> — invitation details, RSVP responses and event-room
            content are visible to the people the host invites, according to the host&apos;s privacy
            settings.
          </li>
          <li>
            <strong>Service providers</strong> — we use infrastructure providers (including Google
            Firebase) for hosting, authentication and storage. They process data only on our
            instructions under contractual safeguards.
          </li>
          <li>
            <strong>Legal and safety</strong> — we may disclose information when required by law, to
            protect rights and safety, or to enforce our Terms and Community Guidelines.
          </li>
        </ul>
        <p>
          We do not sell personal information. We do not share guest lists with advertisers or data
          brokers.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="How long we keep information">
        <p>
          We keep your data only as long as it is needed for the purposes above. Event content
          stays with the event; RSVP records stay while the host needs them. When an account is
          deleted, we remove or anonymise personal information in line with our deletion process —
          subject to limited retention where the law requires it (such as security or financial
          records).
        </p>
        <p>
          Hosts may delete events at any time. Deleting an event removes its invitations, guest
          records and associated rooms and albums.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title="Your rights and choices">
        <ul>
          <li>
            <strong>Access and copy</strong> — ask what personal information we hold about you.
          </li>
          <li>
            <strong>Correct</strong> — fix inaccurate information (you can edit most profile and
            event data yourself in the app).
          </li>
          <li>
            <strong>Delete</strong> — delete your account and personal information, including
            individual events and guest records you created.
          </li>
          <li>
            <strong>Withdraw consent</strong> — for any processing based on consent, at any time.
          </li>
          <li>
            <strong>Object or restrict</strong> — ask us to limit processing in specific
            situations.
          </li>
          <li>
            <strong>Portability</strong> — receive the data you provided in a structured format.
          </li>
        </ul>
        <p>
          To exercise any of these rights, use the account-deletion page or email{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>. We verify
          requests to protect your account and respond within the timelines required by law.
        </p>
      </LegalSection>

      <LegalSection id="children" title="Children&apos;s privacy">
        <p>
          {LEGAL_CONFIG.brandName} is not directed to children under 13 (or the applicable minimum
          age in your country). We do not knowingly collect personal information from children
          without verifiable parental consent. If you believe a child has provided us personal
          information, contact us and we will remove it.
        </p>
      </LegalSection>

      <LegalSection id="security" title="How we protect your information">
        <p>
          We apply industry-standard safeguards: encrypted transport (HTTPS), scoped access
          controls, hashed invitation tokens, server-side checks for privileged actions, and rate
          limiting on public endpoints. Unlisted invitations are served with{' '}
          <code>noindex</code> directives, and invitation pages do not leak referrer information.
        </p>
        <p>
          No system is perfectly secure. If you believe your account or an invitation has been
          compromised, contact us immediately.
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

      <LegalSection id="cookies" title="Cookies and local storage">
        <p>
          We use strictly necessary cookies and local storage for sign-in sessions, your theme and
          language preferences, and password-protected invitation unlock tokens. Full details are in
          our <a href="/legal/cookies">Cookie Policy</a>.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to this policy">
        <p>
          We may update this policy as the product evolves. When we make material changes, we
          update the date at the top of this page and, where appropriate, notify you in the app.
          Continued use after a change means you accept the updated policy.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact and grievance redressal">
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
