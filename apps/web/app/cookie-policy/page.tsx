import React from 'react';
import type { Metadata } from 'next';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

const siteUrl = 'https://www.inviteo.me';
const canonical = `${siteUrl}/cookie-policy`;

export const metadata: Metadata = {
  title: 'Cookie Policy — Managing Your Preferences on inviteo',
  description:
    'Which cookies and local storage inviteo uses, how third parties such as Google work, how to control cookies in your browser, and how to contact us about your preferences.',
  alternates: { canonical },
  openGraph: {
    title: 'Cookie Policy — Managing Your Preferences on inviteo',
    description:
      'Which cookies and local storage inviteo uses, how third parties such as Google work, how to control cookies in your browser, and how to contact us about your preferences.',
    url: canonical,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${siteUrl}/images/og/inviteo-og.png`, width: 1200, height: 630, alt: 'inviteo — bring people together' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cookie Policy — Managing Your Preferences on inviteo',
    description:
      'Which cookies and local storage inviteo uses, how third parties such as Google work, how to control cookies in your browser, and how to contact us about your preferences.',
    images: [`${siteUrl}/images/og/inviteo-og.png`],
  },
};

const SECTIONS = [
  { id: 'what-are-cookies', label: 'What cookies are' },
  { id: 'cookies-we-use', label: 'Cookies we use' },
  { id: 'local-storage', label: 'Local storage' },
  { id: 'third-party', label: 'Third parties' },
  { id: 'advertising', label: 'Advertising' },
  { id: 'managing', label: 'Managing cookies' },
  { id: 'changes', label: 'Changes' },
  { id: 'contact', label: 'Contact' },
];

export default function CookiePolicyPage() {
  return (
    <LegalShell
      kicker="Cookie Policy"
      title="A short list. No surprises."
      lead={`${LEGAL_CONFIG.brandName} uses only the cookies and storage the product needs to work — sign-in sessions, preferences and invitation unlock tokens — plus advertising technology only if and where advertising is ever enabled.`}
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/privacy-policy', label: 'Privacy Policy', hint: 'How we handle personal data.' },
        { href: '/terms', label: 'Terms of Service', hint: 'The rules for using inviteo.' },
        { href: '/legal/guidelines', label: 'Community Guidelines', hint: 'What keeps inviteo safe.' },
        { href: '/contact', label: 'Contact us', hint: 'Questions about cookies.' },
      ]}
    >
      <LegalSection id="what-are-cookies" title="What are cookies">
        <p>
          Cookies are small text files a website stores on your device. Similar technologies —
          session storage and local storage — keep data in your browser instead, and web beacons
          and similar identifiers can track how a page is used. We use these only where they are
          strictly necessary or genuinely useful to you.
        </p>
      </LegalSection>

      <LegalSection id="cookies-we-use" title="Cookies we use">
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-xs sm:text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-border bg-canvas text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">Name</th>
                <th scope="col" className="px-4 py-3 font-semibold">Purpose</th>
                <th scope="col" className="px-4 py-3 font-semibold">Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-mono text-foreground">Firebase Auth session</td>
                <td className="px-4 py-3">Keeps you signed in so you can manage events and RSVP.</td>
                <td className="px-4 py-3">Session, with persisted sign-in where you choose</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-mono text-foreground">inviteo_unlock_*</td>
                <td className="px-4 py-3">
                  Lets an approved guest reopen a password-protected invitation without retyping
                  the password. HttpOnly — never readable by page scripts.
                </td>
                <td className="px-4 py-3">Session</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-mono text-foreground">Google sign-in state</td>
                <td className="px-4 py-3">
                  Set by Google during the sign-in flow so the account you choose comes back to
                  inviteo correctly.
                </td>
                <td className="px-4 py-3">Session</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-foreground">Analytics (Vercel)</td>
                <td className="px-4 py-3">
                  Anonymous, aggregated performance metrics to keep pages fast. No personal event
                  data or guest information is collected.
                </td>
                <td className="px-4 py-3">Persistent, consent-aware</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          We do <strong>not</strong> place third-party advertising trackers inside private
          invitations or the guest RSVP flow.
        </p>
      </LegalSection>

      <LegalSection id="local-storage" title="Local and session storage">
        <ul>
          <li>
            <code>inviteo_locale</code>, <code>inviteo_theme</code>,{' '}
            <code>inviteo_appearance</code> — your language, accent theme and light/dark choice.
          </li>
          <li>
            <code>inviteo_notifications_cache_*</code> — a temporary copy of your recent activity
            so the bell opens instantly.
          </li>
          <li>
            <code>inviteo-demo-session</code> — developer preview only; never used in production.
          </li>
          <li>
            <code>inviteo_planning_checklist</code> — the on-page event-preparation checklist on
            the homepage, saved only in your browser.
          </li>
          <li>Invitation drafts saved on your device, when you choose to keep a draft.</li>
        </ul>
        <p>Clearing your browser storage resets these preferences to their defaults.</p>
      </LegalSection>

      <LegalSection id="third-party" title="Third-party cookies and providers">
        <p>
          Google sets cookies during sign-in, and Google services (Drive albums, Meet links,
          Calendar) set their own cookies when you open them. Those are governed by Google&apos;s
          policies. Any playlist or external link you add to an invitation belongs to that
          provider&apos;s site and may set its own cookies.
        </p>
        <p>
          The providers actually configured for inviteo are listed in the Third-party services
          section of our <a href="/privacy-policy">Privacy Policy</a>.
        </p>
      </LegalSection>

      <LegalSection id="advertising" title="Advertising cookies">
        <p>
          inviteo does not currently serve advertising cookies, and advertising is disabled until
          it is enabled on public content pages only. If advertising is enabled, Google AdSense
          may use cookies, web beacons, IP addresses and other identifiers to serve and measure
          ads. Google and its partners may use those identifiers to show you ads based on visits
          to this and other websites — including personalized advertising where applicable consent
          has been obtained.
        </p>
        <p>
          You can learn how Google uses information from sites that use Google services at{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
            policies.google.com/technologies/partner-sites
          </a>{' '}
          and control your ad personalization at{' '}
          <a href="https://myadcenter.google.com/" rel="noopener noreferrer" target="_blank">
            myadcenter.google.com
          </a>
          .
        </p>
        <p>
          Where consent is required for advertising or optional analytics (for example in the EEA,
          UK and Switzerland), those technologies are not set or read until valid consent is
          collected. We do not use a fake banner that ignores your choice: if a consent mechanism
          is presented to you, your preference is enforced before optional technologies run.
        </p>
      </LegalSection>

      <LegalSection id="managing" title="Managing cookies and preferences">
        <p>
          Most browsers let you view, block or delete cookies in their settings. Blocking strictly
          necessary cookies may break sign-in, RSVP flows or password-protected invitations.
          Preferences like theme and language are stored in your browser and can be changed any
          time from the footer or app settings.
        </p>
        <p>
          When optional cookies are disabled, the product keeps working: sign-in, invitations,
          RSVPs and event features do not depend on them. What changes is that optional
          personalization — such as ads based on your interests — simply does not happen.
        </p>
        <p>
          Cookie preferences can be reviewed or changed at any time through the consent mechanism
          shown when optional technologies apply, and through your browser controls at any time.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to this policy">
        <p>
          If our use of cookies changes materially, we will update this page and the date above.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact">
        <p>
          Questions about cookies or your preferences:{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
      </LegalSection>
    </LegalShell>
  );
}
