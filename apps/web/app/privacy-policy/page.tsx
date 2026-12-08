import React from 'react';
import type { Metadata } from 'next';
import { PrivacyContent } from './PrivacyContent';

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

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
