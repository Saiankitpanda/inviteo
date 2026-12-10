import type { Metadata } from 'next';
import { HomeShowcase } from '@/components/marketing/HomeShowcase';
import { AdSlot } from '@/components/ads/AdSlot';

const siteUrl = 'https://www.inviteo.me';
const canonical = `${siteUrl}/`;

export const metadata: Metadata = {
  title: 'inviteo — Create Digital Invitations & Track RSVPs',
  description:
    'Create beautiful digital event invitations, share one link, and track RSVPs in one place. Free for hosts and guests, no app download required.',
  alternates: { canonical },
  openGraph: {
    title: 'inviteo — Create Digital Invitations & Track RSVPs',
    description:
      'Create beautiful digital event invitations, share one link, and track RSVPs in one place. Free for hosts and guests.',
    url: canonical,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
    images: [{ url: `${siteUrl}/images/og/inviteo-og.png`, width: 1200, height: 630, alt: 'inviteo — bring people together' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'inviteo — Create Digital Invitations & Track RSVPs',
    description:
      'Create beautiful digital event invitations, share one link, and track RSVPs in one place. Free for hosts and guests.',
    images: [`${siteUrl}/images/og/inviteo-og.png`],
  },
};

const webApplicationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'inviteo',
  url: siteUrl,
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Web (any modern browser)',
  description:
    'Create beautiful digital event invitations, share a single link and track RSVPs in one place. Free for hosts and guests, with no app download required.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
};

/**
 * The homepage is the original product showcase — hero, invitation gallery
 * and the three-step journey. Publisher content (features, use cases,
 * planning resources) lives on /about.
 */
export default function HomePage() {
  return (
    <>
      <HomeShowcase />
      {/* Single, policy-gated ad placement: bottom of page, far from any CTA. */}
      <AdSlot className="pb-4" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationJsonLd) }}
      />
    </>
  );
}
