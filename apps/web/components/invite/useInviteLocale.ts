'use client';

import { useAppTheme } from '@/lib/context/ThemeContext';
import { dictionaries } from '@/lib/i18n';

type InviteLocale = Pick<ReturnType<typeof useAppTheme>, 'locale' | 'tr' | 'dateLocale' | 'dict'>;

const ENGLISH_FALLBACK: InviteLocale = {
  locale: 'en',
  tr: (en: string) => en,
  dateLocale: 'en-IN',
  dict: dictionaries.en,
};

/**
 * Locale helper for invitation components. Falls back to English when no
 * AppThemeProvider is mounted (isolated renders such as static markup tests).
 */
export function useInviteLocale(): InviteLocale {
  try {
    return useAppTheme();
  } catch {
    return ENGLISH_FALLBACK;
  }
}
