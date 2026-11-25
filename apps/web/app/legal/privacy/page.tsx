import React from 'react';
import { Card } from '@/components/ui/Card';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6">
      <Card className="p-6 sm:p-8 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Privacy Policy (Configurable Draft)</p>
        <h1 className="text-3xl font-serif font-bold text-foreground">Privacy Policy</h1>
        <p className="text-xs text-muted">
          Entity: {LEGAL_CONFIG.legalEntityName} • Grievance Officer: {LEGAL_CONFIG.grievanceOfficer} • Effective: {LEGAL_CONFIG.effectiveDate}
        </p>
        <div className="space-y-3 text-sm text-muted leading-relaxed">
          <p>
            We collect only the information needed to deliver invitations, track RSVPs, and operate collaborative event spaces (display name, optional email/phone, RSVP status, and preferences).
          </p>
          <p>
            Unlisted and private invitations are served with <code>X-Robots-Tag: noindex, nofollow</code> and <code>Referrer-Policy: no-referrer</code>. Guest contact details are never exposed in public event projections.
          </p>
          <p>
            You may request permanent account deletion at any time from the Account Deletion page or by emailing {LEGAL_CONFIG.contactEmail}.
          </p>
        </div>
      </Card>
    </div>
  );
}
