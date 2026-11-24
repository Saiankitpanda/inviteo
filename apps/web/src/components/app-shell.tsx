'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CalendarPlus, LayoutDashboard, Palette, Settings } from 'lucide-react';
import { SiteHeader } from './site-header';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const items = [
    { href: '/app', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/app/templates', label: t('templates'), icon: Palette },
    { href: '/app/events/new', label: t('create'), icon: CalendarPlus },
    { href: '/app/settings', label: t('settings'), icon: Settings },
  ];
  return (
    <>
      <SiteHeader />
      <div className="container-page pb-24 pt-4 md:pb-10 md:pt-8">
        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <aside className="glass hidden p-3 md:block md:self-start">
            <nav aria-label="Dashboard" className="flex flex-col gap-1">
              {items.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={cn('btn btn-ghost justify-start', pathname === href && 'bg-[color:color-mix(in_oklab,var(--primary)_12%,transparent)]')}>
                  <Icon size={18} /> {label}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
      <nav className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 p-2 md:hidden" aria-label="Mobile dashboard">
        {items.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={cn('flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-xs', pathname === href && 'bg-[color:color-mix(in_oklab,var(--primary)_12%,transparent)]')}>
            <Icon size={18} /><span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
