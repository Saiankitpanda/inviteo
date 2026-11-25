import React from 'react';
import { Card } from '@/components/ui/Card';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6">
      <Card className="p-6 sm:p-8 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Legal Notice (Configurable Draft)</p>
        <h1 className="text-3xl font-serif font-bold text-foreground">Terms and Conditions</h1>
        <p className="text-xs text-muted">
          Entity: {LEGAL_CONFIG.legalEntityName} • Registration: {LEGAL_CONFIG.registrationInfo} • Effective: {LEGAL_CONFIG.effectiveDate}
        </p>
        <div className="space-y-3 text-sm text-muted leading-relaxed">
          <p>
            Welcome to {LEGAL_CONFIG.brandName}. By creating an invitation or submitting an RSVP, you agree to use the platform respectfully and lawfully.
          </p>
          <p>
            Hosts are responsible for the accuracy of event details, venue permissions, and any optional cost or external links shared with guests. {LEGAL_CONFIG.brandName} does not process financial settlements between hosts and guests.
          </p>
          <p>
            We reserve the right to suspend events or accounts that violate our Community Guidelines or applicable law. Contact {LEGAL_CONFIG.contactEmail} for inquiries.
          </p>
        </div>
      </Card>
    </div>
  );
}
