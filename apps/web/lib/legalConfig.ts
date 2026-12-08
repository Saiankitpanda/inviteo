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
