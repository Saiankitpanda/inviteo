import React from 'react';
import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

const siteUrl = 'https://www.inviteo.me';
const canonical = `${siteUrl}/terms`;

export const metadata: Metadata = {
  title: 'Terms of Service — Using inviteo Event Invitations',
  description:
    'The terms that govern creating invitations, RSVPs and collaboration on inviteo — including account rules, event content, prohibited activities and liability.',
  alternates: { canonical },
  openGraph: {
    title: 'Terms of Service — Using inviteo Event Invitations',
    description:
      'The terms that govern creating invitations, RSVPs and collaboration on inviteo — including account rules, event content, prohibited activities and liability.',
    url: canonical,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${siteUrl}/images/og/inviteo-og.png`, width: 1200, height: 630, alt: 'inviteo — bring people together' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms of Service — Using inviteo Event Invitations',
    description:
      'The terms that govern creating invitations, RSVPs and collaboration on inviteo — including account rules, event content, prohibited activities and liability.',
    images: [`${siteUrl}/images/og/inviteo-og.png`],
  },
};

const SECTIONS = [
  { id: 'acceptance', label: 'Acceptance' },
  { id: 'service', label: 'The service' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'event-rules', label: 'Event creation' },
  { id: 'ip', label: 'Intellectual property' },
  { id: 'content', label: 'Your content' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'prohibited', label: 'Prohibited activities' },
  { id: 'warranty', label: 'Disclaimers' },
  { id: 'indemnity', label: 'Indemnification' },
  { id: 'law', label: 'Governing law' },
  { id: 'changes', label: 'Changes' },
  { id: 'contact', label: 'Contact' },
];

export default function TermsPage() {
  return (
    <LegalShell
      kicker="Terms of Service"
      title="The rules of the party."
      lead={`Short version: be respectful, own what you post, keep your guests' trust, and use ${LEGAL_CONFIG.brandName} lawfully. The detailed version is below.`}
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/privacy-policy', label: 'Privacy Policy', hint: 'How we handle personal data.' },
        { href: '/legal/guidelines', label: 'Community Guidelines', hint: 'What keeps inviteo safe.' },
        { href: '/cookie-policy', label: 'Cookie Policy', hint: 'Cookies and local storage.' },
        { href: '/help', label: 'Help Centre', hint: 'Answers for hosts and guests.' },
        { href: '/report', label: 'Report abuse', hint: 'Flag a violation.' },
        { href: '/contact', label: 'Contact us', hint: 'Questions about these terms.' },
      ]}
    >
      <LegalSection id="acceptance" title="Acceptance of terms">
        <p>
          By creating an invitation, submitting an RSVP, or otherwise using{' '}
          {LEGAL_CONFIG.brandName} (the &ldquo;Service&rdquo;), you agree to these Terms of
          Service, our <a href="/privacy-policy">Privacy Policy</a>, our{' '}
          <a href="/cookie-policy">Cookie Policy</a> and our{' '}
          <a href="/legal/guidelines">Community Guidelines</a>. If you do not agree, do not use the
          Service.
        </p>
        <p>
          You must be at least 13 years old — or the minimum age required in your country, where it
          is higher — to use the Service. If you create an account for a business or organisation,
          you confirm you have authority to bind it to these Terms.
        </p>
      </LegalSection>

      <LegalSection id="service" title="Description of the service">
        <p>
          {LEGAL_CONFIG.brandName} lets hosts create digital invitations, share them by link,
          collect RSVPs and collaborate with guests before and after events — including guest
          lists, reminders, event rooms, polls and photo albums. The Service is currently free for
          hosts and guests.
        </p>
        <p>
          {LEGAL_CONFIG.brandName} is a platform and a toolkit — <strong>not</strong> an organiser
          of your events. We do not own, run, insure or guarantee any event. We do not process
          payments, settlements or expense splitting between hosts and guests.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="User accounts">
        <ul>
          <li>
            <strong>Registration</strong> — you sign in with Google or a verified phone number. You
            agree to provide accurate information and keep it current, particularly contact
            details where they matter for an event.
          </li>
          <li>
            <strong>Account security</strong> — keep your sign-in credentials secure and do not
            share your account. You are responsible for all activity under your account. Tell us
            immediately if you believe your account has been compromised, via{' '}
            <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>.
          </li>
          <li>
            <strong>Suspension and termination</strong> — we may suspend or terminate access to the
            Service for violations of these Terms, our Guidelines or applicable law, and remove
            offending content. You may stop using the Service and delete your account at any time —
            see our <a href="/privacy-policy">Privacy Policy</a> for what happens to your data
            afterwards.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="event-rules" title="Event creation rules">
        <p>As a host, you agree that:</p>
        <ul>
          <li>
            <strong>Permitted use</strong> — events must be genuine, lawful gatherings you have the
            right to organize, at venues you have permission to use, for people you are entitled to
            invite.
          </li>
          <li>
            <strong>Prohibited content</strong> — invitations must not contain content that
            violates our Guidelines or the Prohibited activities section below.
          </li>
          <li>
            <strong>Accuracy</strong> — event details you publish (time, venue, capacity, rules)
            must be truthful and kept up to date.
          </li>
          <li>
            <strong>Guest privacy and data</strong> — guest contact details you collect belong to
            your guests. Use them only for the event, keep them confidential, and delete them when
            no longer needed. Hidden venue addresses you receive are for your personal use for
            that event — do not share them publicly or with people who were not invited.
          </li>
          <li>
            <strong>Safety and legality</strong> — you are responsible for your event&apos;s
            compliance with local laws (age limits, licensing, permits) and for the wellbeing of
            attendees.
          </li>
          <li>
            <strong>External links</strong> — any third-party links, payments or costs you share
            are between you, your guests and that third party. We are not a party to them.
          </li>
        </ul>
        <p>
          An RSVP is a commitment to attend. Please respond honestly and update your response if
          your plans change — hosts plan around you.
        </p>
      </LegalSection>

      <LegalSection id="ip" title="Intellectual property">
        <p>
          The {LEGAL_CONFIG.brandName} name, logo, design, software and templates are owned by the
          operating entity behind the Service and protected by applicable laws, along with any
          third-party assets we license. We grant you a limited, non-exclusive licence to use the
          Service for personal or internal purposes — not to copy, resell or rebrand it.
        </p>
        <p>
          You retain ownership of the original invitations, photos, messages and other materials
          you upload or create (&ldquo;Your Content&rdquo;). Third-party materials you use (for
          example, fonts or images in an invitation theme) remain subject to their own licences.
        </p>
      </LegalSection>

      <LegalSection id="content" title="User-generated content">
        <p>
          To operate the Service, you grant {LEGAL_CONFIG.brandName} a worldwide, non-exclusive,
          royalty-free licence to host, store, display, reproduce and distribute Your Content
          solely to operate invitation hosting and display features — for example, serving your
          invitation page to guests, delivering reminders and showing event-room content to
          participants.
        </p>
        <p>
          You are responsible for ensuring you have the rights to share Your Content — including
          the consent of people who appear in photos you upload. Event rooms, photo albums, polls
          and related features are shared spaces: content you post there is visible to the
          event&apos;s participants and may be moderated. We may remove content and suspend access
          where content violates our Guidelines, and we provide report tools for participants.
          Adult-only optional features (such as mutual Crush &amp; Roses) require an explicit 18+
          opt-in and mutual consent.
        </p>
      </LegalSection>

      <LegalSection id="privacy" title="Privacy">
        <p>
          How we collect, use, share and protect personal information is described in our{' '}
          <a href="/privacy-policy">Privacy Policy</a>, which forms part of these Terms. Hosts who
          collect guest information through the Service must also comply with applicable privacy
          laws for their events.
        </p>
      </LegalSection>

      <LegalSection id="prohibited" title="Prohibited activities">
        <p>You agree not to use the Service to:</p>
        <ul>
          <li>send spam, phishing or unsolicited mass invitations;</li>
          <li>create fraudulent or misleading events, or collect personal information under false
            pretences;</li>
          <li>impersonate another person or organisation;</li>
          <li>harass, threaten, defraud or harm anyone;</li>
          <li>share hate speech, illegal content or material that exploits anyone;</li>
          <li>share non-consensual intimate imagery or the private information of others
            (&ldquo;doxxing&rdquo;);</li>
          <li>attempt unauthorized access to accounts, events or systems, or interfere with the
            security, integrity or availability of the Service;</li>
          <li>upload malicious files, or scrape or reverse engineer the Service without
            permission;</li>
          <li>infringe the intellectual property rights of others;</li>
          <li>misuse guest information — sharing, selling or repurposing guest contact details
            beyond the event they were collected for;</li>
          <li>abuse the platform — automated mass creation, artificially inflating metrics or
            gaming moderation systems;</li>
          <li>violate any applicable law, including local event, alcohol and safety regulations.</li>
        </ul>
        <p>
          Full community standards live in our <a href="/legal/guidelines">Community Guidelines</a>.
        </p>
      </LegalSection>

      <LegalSection id="warranty" title="Disclaimers and limitation of liability">
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without
          warranties of any kind, express or implied — including fitness for a particular purpose,
          availability or error-free operation. We work hard to keep {LEGAL_CONFIG.brandName}{' '}
          reliable, but we do not promise it will be uninterrupted or free of defects.
        </p>
        <p>
          To the maximum extent permitted by law, the operating entity behind the Service, its
          affiliates and their team members will not be liable for indirect, incidental, special,
          consequential or punitive damages — including lost data, lost profits or event-related
          losses — arising from your use of the Service. Our total liability for any claim is
          limited to the greater of the amount you paid us in the twelve months before the claim
          (if any) or ₹1,000.
        </p>
        <p>
          Nothing in these Terms limits liability that cannot be limited by law, or affects
          mandatory consumer rights you may have.
        </p>
      </LegalSection>

      <LegalSection id="indemnity" title="Indemnification">
        <p>
          You agree to indemnify and hold harmless the operating entity behind the Service and its
          team members from claims, damages and costs (including reasonable legal costs) arising
          from Your Content, your events, your misuse of guest information, or your breach of
          these Terms or applicable law. This obligation is proportionate to the claim and does
          not apply where the claim arises from our own misconduct.
        </p>
      </LegalSection>

      <LegalSection id="law" title="Governing law and dispute resolution">
        <p>
          These Terms are governed by the laws of {LEGAL_CONFIG.jurisdiction}. You agree to try to
          resolve any dispute with us informally first, by contacting{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>. If we
          cannot resolve it, disputes will be subject to the exclusive jurisdiction of the
          competent courts in the jurisdiction identified in the entity details below.
        </p>
        <p>
          Entity: {LEGAL_CONFIG.legalEntityName} · Registration:{' '}
          {LEGAL_CONFIG.registrationInfo}
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to these terms">
        <p>
          We may update these Terms as the product evolves. Each version is identified by the
          &ldquo;Last updated&rdquo; date at the top of this page. Material changes will be
          announced on this page, and where required we will notify you in the app before they
          take effect. Your continued use after changes means you accept the updated Terms.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact information">
        <p>
          Questions about these Terms:{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
      </LegalSection>
    </LegalShell>
  );
}
