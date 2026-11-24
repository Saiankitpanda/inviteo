'use client';

import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { usePreferences } from '@/store/preferences';

function PreferenceSync() {
  const { appearance, accentTheme } = usePreferences();
  useEffect(() => {
    const root = document.documentElement;
    if (appearance === 'system') root.removeAttribute('data-mode');
    else root.setAttribute('data-mode', appearance);
    root.setAttribute('data-accent', accentTheme);
  }, [appearance, accentTheme]);
  return null;
}

export function Providers({
  children,
  locale,
  messages,
}: {
  children: React.ReactNode;
  locale: string;
  messages: AbstractIntlMessages;
}) {
  const [client] = useState(() => new QueryClient());
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Asia/Kolkata">
      <QueryClientProvider client={client}>
        <PreferenceSync />
        {children}
      </QueryClientProvider>
    </NextIntlClientProvider>
  );
}
