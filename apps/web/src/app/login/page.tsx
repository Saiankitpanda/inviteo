'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SiteHeader } from '@/components/site-header';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const [demoUser, setDemoUser] = useState('');
  return (
    <>
      <SiteHeader />
      <main className="section-pad">
        <div className="container-page max-w-xl">
          <div className="glass card-pad">
            <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
            <p className="muted mt-2">{t('subtitle')}</p>
            <div className="mt-6 rounded-2xl border p-4 text-sm" style={{ borderColor: 'var(--border)', background: 'color-mix(in oklab,var(--primary) 8%, transparent)' }}>
              {t('demoNote')}
            </div>
            <div className="mt-6 space-y-3">
              <button className="btn btn-secondary w-full" disabled title="M1 local demo only">{t('google')} (disabled in M1)</button>
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input className="field" placeholder={t('phoneLabel')} disabled aria-disabled="true" />
                <button className="btn btn-secondary" disabled>{t('sendOtp')}</button>
              </div>
              <button className="btn btn-secondary w-full" disabled>{t('verify')} (disabled in M1)</button>
            </div>
            <hr className="my-6 border-[var(--border)]" />
            <label className="label" htmlFor="demo-name">{t('demo')}</label>
            <div className="flex gap-2">
              <input id="demo-name" className="field" value={demoUser} onChange={(e) => setDemoUser(e.target.value)} placeholder="Demo Host" />
              <button className="btn btn-primary" onClick={() => { localStorage.setItem('inviteo-demo-user', demoUser || 'Demo Host'); router.push('/app'); }}>{t('demo')}</button>
            </div>
            {demoUser && <p className="muted mt-3 text-sm">{t('signedInAs')}: {demoUser}</p>}
          </div>
        </div>
      </main>
    </>
  );
}
