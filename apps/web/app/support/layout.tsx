import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Support — inviteo',
  description: 'Open a support ticket with inviteo and receive a reference ID.',
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
