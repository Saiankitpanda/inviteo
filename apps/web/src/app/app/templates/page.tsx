'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { templates } from '@inviteo/domain';

const categories = ['all', 'celebration', 'gathering', 'milestone', 'travel'] as const;

export default function TemplatesPage() {
  const t = useTranslations('templates');
  const [cat, setCat] = useState<(typeof categories)[number]>('all');
  const filtered = useMemo(() => (cat === 'all' ? templates : templates.filter((x) => x.category === cat)), [cat]);
  return (
    <main>
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
      <p className="muted mt-2">{t('subtitle')}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button key={c} className="btn btn-secondary text-sm" onClick={() => setCat(c)} aria-pressed={cat === c} style={cat === c ? { background: 'var(--primary)', color: 'var(--on-primary)', borderColor: 'transparent' } : undefined}>
            {t(c)}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {filtered.map((tpl) => (
          <div key={tpl.id} className="glass overflow-hidden">
            <Image src={tpl.coverPath} alt="" width={600} height={750} className="aspect-[4/5] w-full object-cover" />
            <div className="p-4">
              <p className="font-semibold capitalize">{tpl.id.replace('-', ' ')}</p>
              <p className="muted text-sm capitalize">{tpl.category}</p>
              <Link href={`/app/events/new?template=${tpl.id}`} className="btn btn-primary mt-4 w-full text-sm">{t('use')}</Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
