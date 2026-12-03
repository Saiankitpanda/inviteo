import type { Metadata } from 'next';
import './globals.css';
import { AppThemeProvider } from '@/lib/context/ThemeContext';
import { AuthProvider } from '@/lib/context/AuthContext';
import { AppChrome } from '@/components/AppChrome';
import { Analytics } from '@vercel/analytics/next';
import { resolveGoogleSiteVerification } from '@/lib/googleSiteVerification';

const googleSiteVerification = resolveGoogleSiteVerification();

const siteUrl = 'https://www.inviteo.me';

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'inviteo',
  url: siteUrl,
  description:
    'Create beautiful event invitations, manage RSVPs, and collaborate with guests.',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'inviteo — Bring people together.',
  description: 'Create beautiful event invitations, manage RSVPs, and collaborate with guests. Perfect for weddings, birthdays, parties, and all celebrations.',
  keywords: ['event invitation', 'RSVP', 'event management', 'party invitation', 'wedding invitation', 'birthday invitation', 'event planning', 'guest management'],
  authors: [{ name: 'inviteo' }],
  creator: 'inviteo',
  publisher: 'inviteo',
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: '/assets/brand/logo-mark.png',
    apple: '/assets/brand/logo-mark.png',
  },
  openGraph: {
    title: 'inviteo — Bring people together',
    description: 'Create beautiful event invitations, manage RSVPs, and collaborate with guests',
    url: siteUrl,
    siteName: 'inviteo',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'inviteo — Bring people together',
    description: 'Create beautiful event invitations, manage RSVPs, and collaborate with guests',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  verification: { google: googleSiteVerification },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Fewer weights = lower RAM/network on phones; display=swap avoids FOIT flashes */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Playfair+Display:wght@600;700&family=Space+Grotesk:wght@500;700&family=Fraunces:wght@600;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@500;700&family=Caveat:wght@600;700&family=Pacifico&family=Fredoka:wght@600;700&family=Permanent+Marker&family=Abril+Fatface&family=Lilita+One&family=Bungee&family=Gochi+Hand&family=Nunito:wght@400;600;700;800&display=swap"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="google-adsense-account" content="ca-pub-6051554277615278" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6051554277615278"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="antialiased flex flex-col min-h-screen">
        <AppThemeProvider>
          <AuthProvider>
            <AppChrome>{children}</AppChrome>
          </AuthProvider>
        </AppThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
