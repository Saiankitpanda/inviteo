import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Report Abuse — inviteo',
  description: 'Report spam, harassment, impersonation or unsafe content on inviteo.',
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
