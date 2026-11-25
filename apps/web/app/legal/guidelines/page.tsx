import React from 'react';
import { Card } from '@/components/ui/Card';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

export default function GuidelinesPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6">
      <Card className="p-6 sm:p-8 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Community Standards</p>
        <h1 className="text-3xl font-serif font-bold text-foreground">Community Guidelines</h1>
        <p className="text-xs text-muted">Effective: {LEGAL_CONFIG.effectiveDate}</p>
        <div className="space-y-3 text-sm text-muted leading-relaxed">
          <p>
            {LEGAL_CONFIG.brandName} is built to bring people together safely. Harassment, hate speech, impersonation, spam, or sharing non-consensual content in event rooms is strictly prohibited.
          </p>
          <p>
            Adult-only opt-in social features (such as mutual Crush &amp; Roses) require mutual consent and must never be used to harass or pressure guests.
          </p>
        </div>
      </Card>
    </div>
  );
}
