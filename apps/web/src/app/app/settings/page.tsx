'use client';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/store/preferences';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const router = useRouter();
  const { locale, appearance, accentTheme, setLocale, setAppearance, setAccentTheme } = usePreferences();
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (!saved) return; const id = setTimeout(() => setSaved(false), 1500); return () => clearTimeout(id); }, [saved]);

  function onLocale(next: 'en' | 'hi') {
    setLocale(next);
    document.cookie = `inviteo-locale=${next}; path=/; max-age=31536000`;
    setSaved(true);
    router.refresh();
  }

  return (
    <main>
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
      <div className="mt-6 grid gap-4 max-w-2xl">
        <div className="glass card-pad">
          <label className="label" htmlFor="locale">{t('language')}</label>
          <select id="locale" className="field" value={locale} onChange={(e) => onLocale(e.target.value as 'en' | 'hi')}>
            <option value="en">{t('en')}</option>
            <option value="hi">{t('hi')}</option>
          </select>
        </div>
        <div className="glass card-pad">
          <label className="label" htmlFor="appearance">{t('appearance')}</label>
          <select id="appearance" className="field" value={appearance} onChange={(e) => { setAppearance(e.target.value as 'system' | 'light' | 'dark'); setSaved(true); }}>
            <option value="system">{t('system')}</option>
            <option value="light">{t('light')}</option>
            <option value="dark">{t('dark')}</option>
          </select>
        </div>
        <div className="glass card-pad">
          <label className="label" htmlFor="accent">{t('accent')}</label>
          <select id="accent" className="field" value={accentTheme} onChange={(e) => { setAccentTheme(e.target.value as 'amethyst' | 'emerald' | 'sapphire' | 'ruby'); setSaved(true); }}>
            <option value="amethyst">{t('amethyst')}</option>
            <option value="emerald">{t('emerald')}</option>
            <option value="sapphire">{t('sapphire')}</option>
            <option value="ruby">{t('ruby')}</option>
          </select>
        </div>
        {saved && <p className="text-sm" style={{ color: 'var(--success)' }} role="status">{t('saved')}</p>}
      </div>
    </main>
  );
}
