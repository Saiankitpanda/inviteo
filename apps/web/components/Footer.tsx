import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border py-8 mt-16 bg-canvas text-muted text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-serif font-bold text-sm text-foreground">inviteo</span>
          <span>— Bring people together.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          <Link href="/help" className="hover:text-foreground transition-colors">
            Help Centre
          </Link>
          <Link href="/support" className="hover:text-foreground transition-colors">
            Support
          </Link>
          <Link href="/report" className="hover:text-foreground transition-colors">
            Report Abuse
          </Link>
          <Link href="/legal/privacy" className="hover:text-foreground transition-colors">
            Privacy
          </Link>
          <Link href="/legal/terms" className="hover:text-foreground transition-colors">
            Terms
          </Link>
          <Link href="/legal/cookies" className="hover:text-foreground transition-colors">
            Cookies
          </Link>
          <Link href="/legal/guidelines" className="hover:text-foreground transition-colors">
            Guidelines
          </Link>
        </div>
        <div>
          <span>© {new Date().getFullYear()} inviteo. Crafted for memorable celebrations.</span>
        </div>
      </div>
    </footer>
  );
};
