import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Support — inviteo',
  description:
    'Open a support ticket with inviteo and receive a reference ID. Get help with invitations, RSVPs, technical issues, privacy requests and abuse reports.',
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
