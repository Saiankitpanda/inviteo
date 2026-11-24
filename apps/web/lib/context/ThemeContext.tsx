'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Locale, getDictionary, dictionaries } from '@inviteo/i18n';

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
}

const AppThemeContext = createContext<AppThemeContextType | null>(null);

const THEME_ACCENTS: Record<Theme, { primary: string; onPrimary: string; border: string }> = {
  amethyst: {
    primary: '#6d28d9',
    onPrimary: '#ffffff',
    border: 'rgba(109, 40, 217, 0.18)',
  },
  emerald: {
    primary: '#059669',
    onPrimary: '#ffffff',
    border: 'rgba(5, 150, 105, 0.18)',
  },
  sapphire: {
    primary: '#2563eb',
    onPrimary: '#ffffff',
    border: 'rgba(37, 99, 235, 0.18)',
  },
  ruby: {
    primary: '#e11d48',
    onPrimary: '#ffffff',
    border: 'rgba(225, 29, 72, 0.18)',
  },
};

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

  useEffect(() => {
    // Apply theme accents to CSS variables
    const root = document.documentElement;
    const accent = THEME_ACCENTS[theme];
    if (accent) {
      root.style.setProperty('--primary', accent.primary);
      root.style.setProperty('--on-primary', accent.onPrimary);
      root.style.setProperty('--border', accent.border);
    }
  }, [theme]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem('inviteo_locale', l);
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
