import React from 'react';
import type { Metadata } from 'next';
import { PrivacyContent } from './PrivacyContent';

export const metadata: Metadata = {
  title: 'Privacy Policy — inviteo',
  description:
    'How inviteo collects, uses and protects your information when you create invitations, RSVP and collaborate on events.',
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
