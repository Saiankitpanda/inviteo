import type { Metadata } from 'next';
import './globals.css';
import { AppThemeProvider } from '@/lib/context/ThemeContext';
import { AuthProvider } from '@/lib/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { GlassDock } from '@/components/navigation/GlassDock';
import { SiteAtmosphere } from '@/components/effects/SiteAtmosphere';

export const metadata: Metadata = {
  title: 'inviteo — Bring people together.',
  description: 'Premium event invitations, RSVP management, and collaborative spaces.',
  icons: {
    icon: '/assets/brand/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Playfair+Display:wght@600;700&family=Space+Grotesk:wght@500;700&family=Fraunces:wght@600;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@500;700&display=swap"
        />
      </head>
      <body className="relative antialiased flex flex-col min-h-screen bg-transparent">
        <AppThemeProvider>
          <AuthProvider>
            <SiteAtmosphere />
            <div className="relative z-10 flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
                {children}
              </main>
              <Footer />
              <GlassDock />
            </div>
          </AuthProvider>
        </AppThemeProvider>
      </body>
    </html>
  );
}
