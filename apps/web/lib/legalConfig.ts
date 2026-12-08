/**
 * Configurable legal & business metadata.
 * Unverified legal/company registration details are kept configurable via
 * environment variables and marked for legal review before production launch.
 * No personal identity is ever rendered on public pages — only the brand.
 */
export const LEGAL_CONFIG = {
  brandName: process.env.NEXT_PUBLIC_APP_NAME || 'inviteo',
  legalEntityName:
    process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || '[Legal Entity Name — Pending Legal Review]',
  registrationInfo:
    process.env.NEXT_PUBLIC_LEGAL_REGISTRATION || '[Registration Number & Jurisdiction — Pending Legal Review]',
  contactEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@inviteo.app',
  grievanceOfficer:
    process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || '[Grievance Officer — Pending Legal Review]',
  jurisdiction: process.env.NEXT_PUBLIC_LEGAL_JURISDICTION || 'the Republic of India',
  effectiveDate: '2026-12-09',
};

const HI_PLACEHOLDERS: Partial<Record<keyof typeof LEGAL_CONFIG, { en: string; hi: string }>> = {
  legalEntityName: {
    en: '[Legal Entity Name — Pending Legal Review]',
    hi: '[कानूनी इकाई का नाम — कानूनी समीक्षा लंबित]',
  },
  registrationInfo: {
    en: '[Registration Number & Jurisdiction — Pending Legal Review]',
    hi: '[पंजीकरण संख्या और अधिकार-क्षेत्र — कानूनी समीक्षा लंबित]',
  },
  grievanceOfficer: {
    en: '[Grievance Officer — Pending Legal Review]',
    hi: '[शिकायत अधिकारी — कानूनी समीक्षा लंबित]',
  },
  jurisdiction: {
    en: 'the Republic of India',
    hi: 'भारत गणराज्य',
  },
};

/**
 * Returns LEGAL_CONFIG with the built-in placeholder/default values swapped for
 * their Hindi equivalents when `locale` is `hi`. Values supplied through
 * environment variables are real data and are returned unchanged.
 */
export function localizeLegalConfig(locale: string): typeof LEGAL_CONFIG {
  if (locale !== 'hi') return LEGAL_CONFIG;
  const next: Record<string, string> = { ...LEGAL_CONFIG };
  (Object.keys(HI_PLACEHOLDERS) as Array<keyof typeof LEGAL_CONFIG>).forEach((key) => {
    const entry = HI_PLACEHOLDERS[key];
    if (entry && LEGAL_CONFIG[key] === entry.en) next[key] = entry.hi;
  });
  return next as typeof LEGAL_CONFIG;
}
