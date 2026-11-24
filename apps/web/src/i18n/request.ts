import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { defaultLocale, locales, messages } from '@inviteo/i18n';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const raw = cookieStore.get('inviteo-locale')?.value;
  const locale = locales.includes(raw as (typeof locales)[number]) ? (raw as keyof typeof messages) : defaultLocale;
  return {
    locale,
    messages: messages[locale],
  };
});
