'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Shield, Palette, Globe, Trash2 } from 'lucide-react';
import { EMOJI_SET } from '@/lib/emoji';

type ProfileDraft = { displayName: string; avatarEmoji: string; bio: string };
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export default function SettingsPage() {
  const { user, profile, updateProfileData, signOut } = useAuth();
  const { locale, setLocale, appearance, setAppearance, dict, tr } = useAppTheme();

  const savedName = profile?.displayName || '';
  const savedAvatar = (profile as any)?.avatarEmoji || '';
  const savedBio = (profile as any)?.bio || '';
  const [draft, setDraft] = useState<ProfileDraft>({ displayName: savedName, avatarEmoji: savedAvatar, bio: savedBio });
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setDraft({ displayName: savedName, avatarEmoji: savedAvatar, bio: savedBio });
  }, [savedName, savedAvatar, savedBio]);

  const updateDraft = (patch: Partial<ProfileDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setSaveStatus('idle');
  };

  const dirty =
    draft.displayName.trim() !== savedName.trim() ||
    draft.avatarEmoji !== savedAvatar ||
    draft.bio.trim() !== savedBio.trim();

  const saveProfile = async () => {
    setSaveStatus('saving');
    try {
      await updateProfileData({
        displayName: draft.displayName.trim(),
        avatarEmoji: draft.avatarEmoji,
        bio: draft.bio.trim(),
      } as any);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
    statusRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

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
            value={draft.displayName}
            onChange={(e) => updateDraft({ displayName: e.target.value })}
          />
          <Input label={dict.profile.email} disabled value={profile?.email || user?.email || tr('N/A', 'उपलब्ध नहीं')} />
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
                aria-label={tr(`Choose ${emoji} as your avatar`, `${emoji} को अपना अवतार चुनें`)}
                aria-pressed={draft.avatarEmoji === emoji}
                onClick={() => updateDraft({ avatarEmoji: emoji })}
                className={`text-xl w-11 h-11 rounded-lg flex items-center justify-center transition-all ${
                  draft.avatarEmoji === emoji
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
          <label htmlFor="profile-bio" className="text-xs font-semibold text-muted uppercase tracking-wider">
            {dict.profile.bioLabel}
          </label>
          <textarea
            id="profile-bio"
            rows={2}
            placeholder={dict.profile.bioPh}
            value={draft.bio}
            onChange={(e) => updateDraft({ bio: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            onClick={() => void saveProfile()}
            isLoading={saveStatus === 'saving'}
            disabled={!dirty || !draft.displayName.trim() || saveStatus === 'saving'}
            className="sm:w-auto"
          >
            {saveStatus === 'saving' ? dict.profile.saving : dict.profile.save}
          </Button>
          <p ref={statusRef} role="status" aria-live="polite" className="text-xs text-muted scroll-mb-32">
            {saveStatus === 'saved' && !dirty && dict.profile.saved}
            {saveStatus === 'error' && <span className="text-pink">{dict.profile.saveError}</span>}
            {dirty && saveStatus !== 'saving' && dict.profile.unsaved}
          </p>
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
