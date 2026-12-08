import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Help Centre — inviteo',
  description:
    'Browse inviteo help topics and frequently asked questions for hosts and guests — creating invitations, RSVPs, reminders, co-hosts, privacy and more.',
};

export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
