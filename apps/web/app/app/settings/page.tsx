'use client';

import React from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme, Theme, Appearance } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Shield, Palette, Globe, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const { user, profile, updateProfileData, signOut } = useAuth();
  const { locale, setLocale, theme, setTheme, appearance, setAppearance, dict } = useAppTheme();

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Account & Appearance</h1>
        <p className="text-sm text-muted mt-1">
          Customize your experience, language preference, and color palette.
        </p>
      </div>

      {/* Profile Details */}
      <Card className="space-y-4">
        <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          Profile Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Display Name"
            value={profile?.displayName || ''}
            onChange={(e) => updateProfileData({ displayName: e.target.value })}
          />
          <Input
            label="Email Address"
            disabled
            value={profile?.email || user?.email || 'N/A'}
          />
        </div>
      </Card>

      {/* Appearance & Accent Theme */}
      <Card className="space-y-6">
        <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
          <Palette className="w-4 h-4 text-primary" />
          Theme & Visual Appearance
        </h2>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">
            Appearance Mode
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['system', 'light', 'dark'] as Appearance[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setAppearance(mode)}
                className={`py-2.5 px-4 rounded-xl border text-xs font-semibold capitalize transition-all ${
                  appearance === mode
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-black/5 dark:bg-white/5 border-border text-muted hover:text-foreground'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">
            Jewel Accent Theme
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['amethyst', 'emerald', 'sapphire', 'ruby'] as Theme[]).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`py-3 px-4 rounded-xl border text-xs font-semibold capitalize transition-all flex items-center gap-2 ${
                  theme === t
                    ? 'border-primary ring-2 ring-primary/30 bg-primary/10'
                    : 'border-border bg-black/5 dark:bg-white/5 text-muted hover:text-foreground'
                }`}
              >
                <div
                  className="w-3.5 h-3.5 rounded-full"
                  style={{
                    backgroundColor:
                      t === 'amethyst'
                        ? '#6d28d9'
                        : t === 'emerald'
                        ? '#059669'
                        : t === 'sapphire'
                        ? '#2563eb'
                        : '#e11d48',
                  }}
                />
                <span>{t}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-primary" />
            Language / भाषा
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setLocale('en')}
              className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
                locale === 'en'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-black/5 dark:bg-white/5 border-border text-muted hover:text-foreground'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLocale('hi')}
              className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
                locale === 'hi'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-black/5 dark:bg-white/5 border-border text-muted hover:text-foreground'
              }`}
            >
              हिन्दी (Hindi)
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
