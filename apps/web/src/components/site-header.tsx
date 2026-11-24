'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function SiteHeader() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    { href: '/', label: t('home') },
    { href: '/app/templates', label: t('templates') },
    { href: '/app', label: t('dashboard') },
    { href: '/app/settings', label: t('settings') },
  ];
  return (
    <header className="sticky top-0 z-50 px-4 py-3 sm:px-6">
      <div className="glass container-page flex items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2" aria-label="inviteo home">
          <Image src="/assets/brand/icon.svg" alt="" width={32} height={32} priority />
          <span className="text-xl font-semibold tracking-tight">inviteo</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn('btn btn-ghost text-sm', pathname === l.href && 'bg-[color:color-mix(in_oklab,var(--primary)_12%,transparent)]')}>
              {l.label}
            </Link>
          ))}
          <Link href="/login" className="btn btn-secondary ml-2 text-sm">{t('login')}</Link>
          <Link href="/app/events/new" className="btn btn-primary text-sm">{t('create')}</Link>
        </nav>
        <button className="btn btn-ghost md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="glass container-page mt-2 p-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={cn('btn btn-ghost justify-start', pathname === l.href && 'bg-[color:color-mix(in_oklab,var(--primary)_12%,transparent)]')}>
                {l.label}
              </Link>
            ))}
            <Link href="/login" onClick={() => setOpen(false)} className="btn btn-secondary">{t('login')}</Link>
            <Link href="/app/events/new" onClick={() => setOpen(false)} className="btn btn-primary">{t('create')}</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
