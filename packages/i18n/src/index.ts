import en from '../messages/en.json';
import hi from '../messages/hi.json';

export const messages = { en, hi } as const;
export type Locale = keyof typeof messages;
export type Messages = typeof en;
export const locales: Locale[] = ['en', 'hi'];
export const defaultLocale: Locale = 'en';
