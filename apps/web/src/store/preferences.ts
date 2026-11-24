'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AccentTheme, Appearance, Locale } from '@inviteo/domain';

type PrefState = {
  locale: Locale;
  appearance: Appearance;
  accentTheme: AccentTheme;
  setLocale: (locale: Locale) => void;
  setAppearance: (appearance: Appearance) => void;
  setAccentTheme: (accentTheme: AccentTheme) => void;
};

export const usePreferences = create<PrefState>()(
  persist(
    (set) => ({
      locale: 'en',
      appearance: 'system',
      accentTheme: 'amethyst',
      setLocale: (locale) => {
        document.cookie = `inviteo-locale=${locale}; path=/; max-age=31536000`;
        set({ locale });
      },
      setAppearance: (appearance) => set({ appearance }),
      setAccentTheme: (accentTheme) => set({ accentTheme }),
    }),
    { name: 'inviteo-preferences' },
  ),
);
