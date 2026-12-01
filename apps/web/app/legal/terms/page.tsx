import React from 'react';
import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export const metadata: Metadata = {
  title: 'Terms & Conditions — inviteo',
  description:
    'The terms that govern creating invitations, RSVPs and collaboration on inviteo.',
};

const SECTIONS = [
  { id: 'acceptance', label: 'Acceptance' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'service', label: 'The service' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'content', label: 'Your content' },
  { id: 'acceptable-use', label: 'Acceptable use' },
  { id: 'hosts', label: 'Hosts' },
  { id: 'guests', label: 'Guests & RSVPs' },
  { id: 'rooms', label: 'Event rooms' },
  { id: 'third-party', label: 'Third parties' },
  { id: 'ip', label: 'Intellectual property' },
  { id: 'warranty', label: 'Warranties' },
  { id: 'liability', label: 'Liability' },
  { id: 'indemnity', label: 'Indemnity' },
  { id: 'termination', label: 'Suspension' },
  { id: 'changes', label: 'Changes' },
  { id: 'law', label: 'Governing law' },
  { id: 'contact', label: 'Contact' },
];

export default function TermsPage() {
  return (
    <LegalShell
      kicker="Terms & Conditions"
      title="The rules of the party."
      lead={`Short version: be respectful, own what you post, keep your guests' trust, and use ${LEGAL_CONFIG.brandName} lawfully. The detailed version is below.`}
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/legal/privacy', label: 'Privacy Policy', hint: 'How we handle personal data.' },
        { href: '/legal/guidelines', label: 'Community Guidelines', hint: 'What keeps inviteo safe.' },
        { href: '/legal/cookies', label: 'Cookie Policy', hint: 'Cookies and local storage.' },
        { href: '/help', label: 'Help Centre', hint: 'Answers for hosts and guests.' },
        { href: '/report', label: 'Report abuse', hint: 'Flag a violation.' },
        { href: '/support', label: 'Contact support', hint: 'Questions about these terms.' },
      ]}
    >
      <LegalSection id="acceptance" title="Acceptance of these terms">
        <p>
          By creating an invitation, submitting an RSVP, or otherwise using{' '}
          {LEGAL_CONFIG.brandName} (the &ldquo;Service&rdquo;), you agree to these Terms &amp;
          Conditions, our <a href="/legal/privacy">Privacy Policy</a>, our{' '}
          <a href="/legal/cookies">Cookie Policy</a> and our{' '}
          <a href="/legal/guidelines">Community Guidelines</a>. If you do not agree, do not use the
          Service.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" title="Eligibility">
        <p>
          You must be at least 13 years old — or the minimum age required in your country — to use
          the Service. If you create an account for a business or organisation, you confirm you have
          authority to bind it to these Terms.
        </p>
      </LegalSection>

      <LegalSection id="service" title="About the Service">
        <p>
          {LEGAL_CONFIG.brandName} lets hosts create beautiful invitations, share them by link,
          collect RSVPs and collaborate with guests before and after events. The Service is
          currently free for hosts and guests.
        </p>
        <p>
          {LEGAL_CONFIG.brandName} is a platform and a toolkit — <strong>not</strong> an organiser
          of your events. We do not own, run, insure or guarantee any event. We do not process
          payments, settlements or expense splitting between hosts and guests.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="Your account">
        <ul>
          <li>Keep your sign-in credentials secure and do not share your account.</li>
          <li>You are responsible for all activity under your account.</li>
          <li>
            Provide accurate information and keep it current — particularly your contact details
            where they matter for an event.
          </li>
          <li>
            Tell us immediately if you believe your account has been compromised, via{' '}
            <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="content" title="Your content and licences">
        <p>
          You retain ownership of the invitations, photos, messages and other content you create
          (&ldquo;Your Content&rdquo;). You grant {LEGAL_CONFIG.brandName} a worldwide,
          non-exclusive, royalty-free licence to host, store, display, reproduce and distribute Your
          Content solely to operate the Service — for example, serving your invitation page to
          guests, delivering reminders, and showing event-room content to participants.
        </p>
        <p>
          You are responsible for ensuring you have the rights to share Your Content — including
          the consent of people who appear in photos you upload.
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" title="Acceptable use">
        <p>You agree not to use the Service to:</p>
        <ul>
          <li>harass, threaten, defraud or harm anyone;</li>
          <li>share hate speech, illegal content or material that exploits anyone;</li>
          <li>impersonate another person or organisation;</li>
          <li>send spam, phishing or unsolicited mass invitations;</li>
          <li>
            share non-consensual intimate imagery or private information of others
            (&ldquo;doxxing&rdquo;);
          </li>
          <li>interfere with the security, integrity or availability of the Service;</li>
          <li>scrape, reverse engineer or extract data from the Service without permission;</li>
          <li>violate any applicable law, including local event, alcohol and safety regulations.</li>
        </ul>
        <p>
          Full community standards live in our{' '}
          <a href="/legal/guidelines">Community Guidelines</a>.
        </p>
      </LegalSection>

      <LegalSection id="hosts" title="Host responsibilities">
        <ul>
          <li>
            <strong>Accuracy</strong> — event details you publish (time, venue, capacity, rules)
            must be truthful and kept up to date.
          </li>
          <li>
            <strong>Permission</strong> — you must have the right to use any venue and to invite
            the people you invite.
          </li>
          <li>
            <strong>Guest data</strong> — guest contact details you collect belong to your guests.
            Use them only for the event, keep them confidential, and delete them when no longer
            needed.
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
      </LegalSection>

      <LegalSection id="guests" title="Guests and RSVPs">
        <p>
          An RSVP is a commitment to attend. Please respond honestly and update your response if
          your plans change — hosts plan around you. Where a host hides a venue until you RSVP, that
          address is for your personal use for that event; do not share it publicly or with people
          who were not invited.
        </p>
      </LegalSection>

      <LegalSection id="rooms" title="Event rooms, memories and user content">
        <p>
          Event rooms, photo albums, polls and related features are shared spaces. Content you post
          there is visible to the event&apos;s participants and may be moderated. Respect
          participants&apos; privacy: ask before sharing others&apos; photos or contact details.
        </p>
        <p>
          We may remove content and suspend access to these features where content violates our
          Guidelines, and we provide report tools for participants. Adult-only optional features
          (such as mutual Crush &amp; Roses) require an explicit 18+ opt-in and mutual consent.
        </p>
      </LegalSection>

      <LegalSection id="third-party" title="Third-party services">
        <p>
          The Service integrates with third parties you choose — for example Google sign-in,
          Google Drive albums, Google Meet links, Google Calendar, and music links you add. Those
          services have their own terms and privacy policies, and your use of them is between you
          and that provider. We are not responsible for their availability or content.
        </p>
      </LegalSection>

      <LegalSection id="ip" title="Intellectual property">
        <p>
          The {LEGAL_CONFIG.brandName} name, logo, design, software and templates are owned by the
          operating entity behind the Service and protected by applicable laws. We grant you a
          limited, non-exclusive licence to use the Service for personal or internal purposes —
          not to copy, resell or rebrand it.
        </p>
      </LegalSection>

      <LegalSection id="warranty" title="Disclaimer of warranties">
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without
          warranties of any kind, express or implied — including fitness for a particular purpose,
          availability or error-free operation. We work hard to keep {LEGAL_CONFIG.brandName}{' '}
          reliable, but we do not promise it will be uninterrupted or free of defects.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="Limitation of liability">
        <p>
          To the maximum extent permitted by law, the operating entity behind the Service, its
          affiliates and their team members will not be liable for indirect, incidental, special,
          consequential or punitive damages — including lost data, lost profits or event-related
          losses — arising from your use of the Service. Our total liability for any claim is
          limited to the greater of the amount you paid us in the twelve months before the claim
          (if any) or ₹1,000.
        </p>
        <p>Nothing in these Terms limits liability that cannot be limited by law.</p>
      </LegalSection>

      <LegalSection id="indemnity" title="Indemnification">
        <p>
          You agree to indemnify and hold harmless the operating entity behind the Service and its
          team members from claims, damages and costs arising from Your Content, your events, or
          your breach of these Terms or applicable law.
        </p>
      </LegalSection>

      <LegalSection id="termination" title="Suspension and termination">
        <p>
          We may suspend or terminate access to the Service for violations of these Terms, our
          Guidelines or applicable law, and remove offending content. You may stop using the
          Service and delete your account at any time — see our{' '}
          <a href="/legal/privacy">Privacy Policy</a> for what happens to your data afterwards.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to these terms">
        <p>
          We may update these Terms as the product evolves. Material changes will be announced on
          this page, and where required we will notify you in the app before they take effect. Your
          continued use after changes means you accept the updated Terms.
        </p>
      </LegalSection>

      <LegalSection id="law" title="Governing law and dispute resolution">
        <p>
          These Terms are governed by the laws of {LEGAL_CONFIG.jurisdiction}. You agree to try to
          resolve any dispute with us informally first, by contacting{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>. If we
          cannot resolve it, disputes will be subject to the exclusive jurisdiction of the
          competent courts in the jurisdiction identified in the entity details above.
        </p>
        <p>
          Entity: {LEGAL_CONFIG.legalEntityName} · Registration:{' '}
          {LEGAL_CONFIG.registrationInfo}
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact">
        <p>
          Questions about these Terms:{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
      </LegalSection>
    </LegalShell>
  );
}
