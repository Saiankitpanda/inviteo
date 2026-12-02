import React from 'react';
import type { Metadata } from 'next';
import { TermsContent } from './TermsContent';

export const metadata: Metadata = {
  title: 'Terms & Conditions — inviteo',
  description:
    'The terms that govern creating invitations, RSVPs and collaboration on inviteo.',
};

export default function TermsPage() {
  return <TermsContent />;
}
