import React from 'react';
import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export const metadata: Metadata = {
  title: 'Community Guidelines — inviteo',
  description: 'The standards that keep inviteo invitations, rooms and events safe and respectful.',
};

const SECTIONS = [
  { id: 'promise', label: 'Our promise' },
  { id: 'respect', label: 'Be respectful' },
  { id: 'legal', label: 'Keep it legal' },
  { id: 'honest', label: 'Honest invites' },
  { id: 'consent', label: 'Privacy & consent' },
  { id: 'rooms', label: 'Rooms & memories' },
  { id: 'adult', label: 'Adult features' },
  { id: 'no-spam', label: 'No spam' },
  { id: 'reporting', label: 'Reporting' },
  { id: 'enforcement', label: 'Enforcement' },
];

export default function GuidelinesPage() {
  return (
    <LegalShell
      kicker="Community Guidelines"
      title="Bring people together. Keep people safe."
      lead={`${LEGAL_CONFIG.brandName} exists for good moments — birthdays, weddings, farewells, plans with friends. These guidelines set the standard for every invitation, room and event on the platform.`}
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/legal/terms', label: 'Terms & Conditions', hint: 'The legal rules for inviteo.' },
        { href: '/legal/privacy', label: 'Privacy Policy', hint: 'How we handle personal data.' },
        { href: '/report', label: 'Report a violation', hint: 'Flag unsafe content or behaviour.' },
        { href: '/support', label: 'Contact support', hint: 'Questions about the guidelines.' },
        { href: '/help', label: 'Help Centre', hint: 'Answers for hosts and guests.' },
      ]}
    >
      <LegalSection id="promise" title="Our promise">
        <p>
          We want every guest to feel welcome and every host to feel in control. These guidelines
          apply to everything shared on {LEGAL_CONFIG.brandName} — invitations, RSVPs, messages,
          reactions, polls, photos and event rooms. Breaking them may lead to content removal,
          feature restrictions, or account suspension, as described in our{' '}
          <a href="/legal/terms">Terms</a>.
        </p>
      </LegalSection>

      <LegalSection id="respect" title="Be kind and respectful">
        <ul>
          <li>No harassment, bullying, threats or intimidation — in public or private spaces.</li>
          <li>No hate speech or discrimination based on race, caste, religion, gender, sexuality, disability or anything else a person cannot change.</li>
          <li>Disagree respectfully. A group chat debate is fine; personal attacks are not.</li>
        </ul>
      </LegalSection>

      <LegalSection id="legal" title="Keep it legal and safe">
        <ul>
          <li>No illegal activity, or invitations to it — including violence, drugs or underage drinking.</li>
          <li>No content that exploits, endangers or sexualises minors — ever.</li>
          <li>No weapons, unsafe stunt invitations, or events designed to cause harm.</li>
          <li>Respect local law for your event: permits, noise, age limits and venue rules are the host&apos;s responsibility.</li>
        </ul>
      </LegalSection>

      <LegalSection id="honest" title="Honest invitations">
        <ul>
          <li>Don&apos;t impersonate another person, brand or organisation.</li>
          <li>Don&apos;t fake events, fake RSVPs or trick people into sharing details.</li>
          <li>Don&apos;t use invitations for phishing, scams or fraud.</li>
        </ul>
      </LegalSection>

      <LegalSection id="consent" title="Privacy and consent">
        <ul>
          <li>Never share someone&apos;s personal information — phone numbers, addresses, photos — without their consent.</li>
          <li>Ask before adding people to invitations; respect when someone declines or leaves.</li>
          <li>Never share non-consensual intimate imagery. It is removed immediately and may be reported to authorities.</li>
          <li>Guest contact details you collect as a host belong to your guests — use them only for that event.</li>
        </ul>
      </LegalSection>

      <LegalSection id="rooms" title="Event rooms and memories">
        <ul>
          <li>Rooms and albums are shared spaces — post what you&apos;d be happy for the whole guest list to see.</li>
          <li>Photos of others need their consent, especially in shared albums.</li>
          <li>Use report tools for anything that breaks these guidelines; hosts can also moderate their own rooms.</li>
        </ul>
      </LegalSection>

      <LegalSection id="adult" title="Adult-only features (18+)">
        <p>
          Some optional social features — such as mutual Crush &amp; Roses — are adult-only and
          require an explicit 18+ opt-in. They must always be mutual and consensual:
        </p>
        <ul>
          <li>Never use them to pressure, harass or expose anyone.</li>
          <li>Respect every &ldquo;no&rdquo; — immediately and completely.</li>
          <li>Do not share others&apos; results or choices without their permission.</li>
        </ul>
      </LegalSection>

      <LegalSection id="no-spam" title="No spam or undisclosed promotion">
        <ul>
          <li>No unsolicited mass invitations or link-dropping in rooms.</li>
          <li>If you promote a product, service or brand inside an event space, disclose it clearly.</li>
          <li>No buying or selling of inviteo links, engagement or guest data.</li>
        </ul>
      </LegalSection>

      <LegalSection id="reporting" title="Reporting violations">
        <p>
          Seen something that breaks these guidelines? Use the{' '}
          <a href="/report">Report abuse</a> page or the in-app report controls on messages and
          content. Include the invitation link and as much context as you can — every report is
          reviewed by our moderation team, and you will receive a reference ID.
        </p>
      </LegalSection>

      <LegalSection id="enforcement" title="Enforcement and appeals">
        <p>
          We respond proportionally: a warning or content removal first; temporary restrictions for
          repeated violations; account suspension for serious or persistent abuse. Decisions can be
          appealed by replying to the reference ID you received or by contacting{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
