import React from 'react';
import type { Metadata } from 'next';
import { GuidelinesContent } from './GuidelinesContent';

export const metadata: Metadata = {
  title: 'Community Guidelines — inviteo',
  description: 'The standards that keep inviteo invitations, rooms and events safe and respectful.',
};

export default function GuidelinesPage() {
  return <GuidelinesContent />;
}
