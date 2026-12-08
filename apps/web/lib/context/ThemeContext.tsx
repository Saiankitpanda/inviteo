'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Locale, getDictionary, dictionaries } from '@/lib/i18n';

export type Theme = 'emerald' | 'sapphire' | 'amethyst' | 'ruby';
export type Appearance = 'system' | 'light' | 'dark';

interface AppThemeContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
  dict: typeof dictionaries.en;
  /** Inline translation: returns the Hindi string when the locale is `hi`, otherwise English. */
  tr: (en: string, hi: string) => string;
  /** BCP-47 tag for `toLocale*String` and `Intl` calls. */
  dateLocale: string;
}

const AppThemeContext = createContext<AppThemeContextType | null>(null);

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('en');
  const [theme, setThemeState] = useState<Theme>('amethyst');
  const [appearance, setAppearanceState] = useState<Appearance>('system');

  useEffect(() => {
    // Read saved preferences from localStorage if available
    const savedLocale = localStorage.getItem('inviteo_locale') as Locale;
    const savedTheme = localStorage.getItem('inviteo_theme') as Theme;
    const savedAppearance = localStorage.getItem('inviteo_appearance') as Appearance;

    if (savedLocale && (savedLocale === 'en' || savedLocale === 'hi')) {
      setLocaleState(savedLocale);
      document.documentElement.lang = savedLocale;
    }
    if (savedTheme && ['emerald', 'sapphire', 'amethyst', 'ruby'].includes(savedTheme)) {
      setThemeState(savedTheme);
    }
    if (savedAppearance && ['system', 'light', 'dark'].includes(savedAppearance)) {
      setAppearanceState(savedAppearance);
    }
  }, []);

  useEffect(() => {
    // Apply appearance mode to document
    const root = document.documentElement;
    if (appearance === 'dark') {
      root.setAttribute('data-mode', 'dark');
      root.classList.add('dark');
    } else if (appearance === 'light') {
      root.setAttribute('data-mode', 'light');
      root.classList.remove('dark');
    } else {
      root.removeAttribute('data-mode');
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isSystemDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [appearance]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem('inviteo_locale', l);
    document.documentElement.lang = l;
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem('inviteo_theme', t);
  };

  const setAppearance = (a: Appearance) => {
    setAppearanceState(a);
    localStorage.setItem('inviteo_appearance', a);
  };

  const dict = getDictionary(locale);
  const tr = (en: string, hi: string) => (locale === 'hi' ? hi : en);
  const dateLocale = locale === 'hi' ? 'hi-IN' : 'en-IN';

  return (
    <AppThemeContext.Provider
      value={{
        locale,
        setLocale,
        theme,
        setTheme,
        appearance,
        setAppearance,
        dict,
        tr,
        dateLocale,
      }}
    >
      {children}
    </AppThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within an AppThemeProvider');
  }
  return context;
};
