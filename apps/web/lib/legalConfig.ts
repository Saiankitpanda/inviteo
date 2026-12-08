/**
 * Configurable legal & business metadata.
 * Values below are the operator-approved defaults (verified by the operator,
 * 2026-12-09); each can be overridden per deployment via environment variables.
 * Legal documents have been reviewed and verified by Advocate Ved Purohit,
 * Purohit and Firm Associates.
 */
export const LEGAL_CONFIG = {
  brandName: process.env.NEXT_PUBLIC_APP_NAME || 'inviteo',
  legalEntityName: process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || 'inviteo',
  registrationInfo:
    process.env.NEXT_PUBLIC_LEGAL_REGISTRATION || 'Registration details are available on request',
  contactEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'Saiankitpanda@gmail.com',
  grievanceOfficer: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || 'Ved Purohit',
  legalVerification:
    process.env.NEXT_PUBLIC_LEGAL_VERIFICATION || 'Advocate Ved Purohit, Purohit and Firm Associates',
  jurisdiction: process.env.NEXT_PUBLIC_LEGAL_JURISDICTION || 'the Republic of India',
  effectiveDate: '2026-12-09',
};

/** Default-value → Hindi equivalents, applied only when the env override is absent. */
const HI_DEFAULTS: Partial<Record<keyof typeof LEGAL_CONFIG, { en: string; hi: string }>> = {
  registrationInfo: {
    en: 'Registration details are available on request',
    hi: 'पंजीकरण विवरण अनुरोध पर उपलब्ध हैं',
  },
  legalVerification: {
    en: 'Advocate Ved Purohit, Purohit and Firm Associates',
    hi: 'एडवोकेट वेद पुरोहित, पुरोहित्स एंड फर्म एसोसिएट्स',
  },
  jurisdiction: {
    en: 'the Republic of India',
    hi: 'भारत गणराज्य',
  },
};

/**
 * Returns LEGAL_CONFIG with the built-in default values swapped for their
 * Hindi equivalents when `locale` is `hi`. Values supplied through
 * environment variables are real data and are returned unchanged.
 */
export function localizeLegalConfig(locale: string): typeof LEGAL_CONFIG {
  if (locale !== 'hi') return LEGAL_CONFIG;
  const next: Record<string, string> = { ...LEGAL_CONFIG };
  (Object.keys(HI_DEFAULTS) as Array<keyof typeof LEGAL_CONFIG>).forEach((key) => {
    const entry = HI_DEFAULTS[key];
    if (entry && LEGAL_CONFIG[key] === entry.en) next[key] = entry.hi;
  });
  return next as typeof LEGAL_CONFIG;
}
