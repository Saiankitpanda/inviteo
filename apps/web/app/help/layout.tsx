import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Help Centre — inviteo',
  description: 'Answers for inviteo hosts, co-hosts and guests.',
};

export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
