import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border py-8 mt-16 bg-canvas text-muted text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-serif font-bold text-sm text-foreground">inviteo</span>
          <span>— Bring people together.</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/privacy" className="hover:text-foreground transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">
            Terms of Service
          </Link>
          <Link href="/app" className="hover:text-foreground transition-colors">
            Event Studio
          </Link>
        </div>
        <div>
          <span>© {new Date().getFullYear()} inviteo. Crafted for memorable celebrations.</span>
        </div>
      </div>
    </footer>
  );
};
