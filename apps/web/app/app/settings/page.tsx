'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PageIntro } from '@/components/PageIntro';

type ProfileDraft = { displayName: string; photoURL: string; bio: string };
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function readAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('canvas'));
        return;
      }
      const scale = Math.max(size / image.width, size / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    image.src = url;
  });
}

export default function SettingsPage() {
  const { user, profile, updateProfileData } = useAuth();
  const { dict, tr } = useAppTheme();

  const savedName = profile?.displayName || '';
  const savedPhoto = profile?.photoURL || '';
  const savedBio = (profile as any)?.bio || '';
  const [draft, setDraft] = useState<ProfileDraft>({ displayName: savedName, photoURL: savedPhoto, bio: savedBio });
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [photoError, setPhotoError] = useState('');
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setDraft({ displayName: savedName, photoURL: savedPhoto, bio: savedBio });
  }, [savedName, savedPhoto, savedBio]);

  const updateDraft = (patch: Partial<ProfileDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setSaveStatus('idle');
  };

  const dirty =
    draft.displayName.trim() !== savedName.trim() ||
    draft.photoURL !== savedPhoto ||
    draft.bio.trim() !== savedBio.trim();

  const onPhoto = async (file: File | undefined) => {
    setPhotoError('');
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      setPhotoError(dict.profile.avatarError);
      return;
    }
    try {
      const photoURL = await readAvatarFile(file);
      if (photoURL.length > 170000) {
        setPhotoError(dict.profile.avatarError);
        return;
      }
      updateDraft({ photoURL });
    } catch {
      setPhotoError(dict.profile.avatarError);
    }
  };

  const saveProfile = async () => {
    setSaveStatus('saving');
    try {
      await updateProfileData({
        displayName: draft.displayName.trim(),
        photoURL: draft.photoURL,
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
        <PageIntro kicker={tr('Profile', 'प्रोफ़ाइल')} title={dict.settings.title} sub={dict.settings.subtitle} />
      </div>

      {/* Profile Details */}
      <Card className="space-y-4">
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
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-black/5 flex items-center justify-center">
              {draft.photoURL ? (
                <img src={draft.photoURL} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-foreground">
                  {(draft.displayName || user?.email || '?').trim().charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#d7ff00] px-4 text-xs font-bold text-[#151515]">
                {draft.photoURL ? dict.profile.avatarChange : dict.profile.avatarUpload}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    void onPhoto(file);
                  }}
                />
              </label>
              {draft.photoURL ? (
                <button
                  type="button"
                  onClick={() => updateDraft({ photoURL: '' })}
                  className="min-h-[44px] rounded-full border border-border px-4 text-xs font-semibold text-foreground"
                >
                  {dict.profile.avatarRemove}
                </button>
              ) : null}
            </div>
          </div>
          {photoError ? <p className="mt-2 text-xs text-pink">{photoError}</p> : null}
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
            {dict.profile.save}
          </Button>
          <p ref={statusRef} role="status" aria-live="polite" className="text-xs text-muted scroll-mb-32">
            {saveStatus === 'saved' && !dirty && dict.profile.saved}
            {saveStatus === 'error' && <span className="text-pink">{dict.profile.saveError}</span>}
            {dirty && saveStatus !== 'saving' && dict.profile.unsaved}
          </p>
        </div>
      </Card>
    </div>
  );
}
