import React from 'react';
import { Card } from '@/components/ui/Card';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export default function CookiePolicyPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6">
      <Card className="p-6 sm:p-8 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Cookie Policy (Configurable Draft)</p>
        <h1 className="text-3xl font-serif font-bold text-foreground">Cookie Policy</h1>
        <p className="text-xs text-muted">Effective: {LEGAL_CONFIG.effectiveDate}</p>
        <div className="space-y-3 text-sm text-muted leading-relaxed">
          <p>
            {LEGAL_CONFIG.brandName} uses strictly necessary cookies and local storage for authentication sessions, theme/language preferences, and password-protected invitation unlock tokens (<code>inviteo_unlock_*</code>).
          </p>
          <p>
            We do not place third-party advertising trackers inside private invitation or guest RSVP flows.
          </p>
        </div>
      </Card>
    </div>
  );
}
