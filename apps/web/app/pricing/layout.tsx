import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — inviteo',
  description:
    'inviteo is free for hosts and guests today. Optional paid plans are on the roadmap, clearly marked.',
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
