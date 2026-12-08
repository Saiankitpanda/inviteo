import React from 'react';
import type { Metadata } from 'next';
import { CookiesContent } from './CookiesContent';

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

export default function CookiePolicyPage() {
  return <CookiesContent />;
}
