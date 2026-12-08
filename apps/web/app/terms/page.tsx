import React from 'react';
import type { Metadata } from 'next';
import { TermsContent } from './TermsContent';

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

export default function TermsPage() {
  return <TermsContent />;
}
