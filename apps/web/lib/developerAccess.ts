const PRODUCTION_HOSTS = new Set(['inviteo.me', 'www.inviteo.me']);

function hostname(host?: string | null): string {
  return String(host || '')
    .split(':')[0]
    .trim()
    .toLowerCase();
}

/** inviteo.me is the live site. Preview and local hosts are not. */
export function isProductionHost(host?: string | null): boolean {
  return PRODUCTION_HOSTS.has(hostname(host));
}

/**
 * Developer access is for local runs and Vercel preview deployments.
 * It stays off for Vercel production and for inviteo.me, even if a preview
 * build is opened on that host.
 */
export function isDeveloperEnvironment(host?: string | null): boolean {
  const resolved =
    host ?? (typeof window !== 'undefined' ? window.location.host : '');
  if (isProductionHost(resolved)) return false;
  if (process.env.VERCEL_ENV === 'production') return false;
  if (process.env.VERCEL_ENV === 'preview' || process.env.VERCEL_ENV === 'development') return true;
  if (process.env.NEXT_PUBLIC_DEVELOPER_ACCESS === 'true') return true;
  return !process.env.VERCEL;
}
