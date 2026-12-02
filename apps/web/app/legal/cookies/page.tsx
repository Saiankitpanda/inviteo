import React from 'react';
import type { Metadata } from 'next';
import { CookiesContent } from './CookiesContent';

export const metadata: Metadata = {
  title: 'Cookie Policy — inviteo',
  description: 'The cookies and local storage inviteo uses, and how to control them.',
};

export default function CookiePolicyPage() {
  return <CookiesContent />;
}
