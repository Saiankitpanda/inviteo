'use client';

import React from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Shield, Palette, Globe, Trash2 } from 'lucide-react';
import { EMOJI_SET } from '@/lib/emoji';

export default function SettingsPage() {
  const { user, profile, updateProfileData, signOut } = useAuth();
  const { locale, setLocale, appearance, setAppearance, dict } = useAppTheme();

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">{dict.settings.title}</h1>
        <p className="text-sm text-muted mt-1">{dict.settings.subtitle}</p>
      </div>

      {/* Profile Details */}
      <Card className="space-y-4">
        <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          {dict.settings.profile}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={dict.profile.displayName}
            value={profile?.displayName || ''}
            onChange={(e) => updateProfileData({ displayName: e.target.value })}
          />
          <Input label={dict.profile.email} disabled value={profile?.email || user?.email || 'N/A'} />
        </div>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-2">
            {dict.profile.avatarLabel}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_SET.slice(0, 16).map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => updateProfileData({ avatarEmoji: emoji } as any)}
                aria-label={`Choose ${emoji} as your avatar`}
                aria-pressed={(profile as any)?.avatarEmoji === emoji}
                className={`text-xl w-11 h-11 rounded-lg flex items-center justify-center transition-all ${
                  (profile as any)?.avatarEmoji === emoji
                    ? 'bg-primary/20 ring-2 ring-primary/40 scale-110'
                    : 'bg-black/5 dark:bg-white/5 hover:bg-black/10'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-left">
          <label className="text-xs font-semibold text-muted uppercase tracking-wider">
            {dict.profile.bioLabel}
          </label>
          <textarea
            rows={2}
            placeholder={dict.profile.bioPh}
            defaultValue={(profile as any)?.bio || ''}
            onBlur={(e) => updateProfileData({ bio: e.target.value } as any)}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          />
        </div>
      </Card>

      {/* Appearance & Accent Theme */}
      <Card className="space-y-6">
        <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
          <Palette className="w-4 h-4 text-primary" />
          {dict.settings.appearance}
        </h2>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">
            {dict.settings.appearance}
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ['system', dict.settings.system],
                ['light', dict.settings.day],
                ['dark', dict.settings.afterHours],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAppearance(mode)}
                aria-pressed={appearance === mode}
                className={`min-h-[44px] py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
                  appearance === mode
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-black/5 dark:bg-white/5 border-border text-muted hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-primary" />
            {dict.settings.language}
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
