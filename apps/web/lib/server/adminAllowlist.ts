/**
 * Server-only admin allowlist.
 * A caller is an admin only when their verified Firebase email matches.
 * Demo sessions are never listed here.
 */
const OWNER_EMAILS = ['saiankitpanda21@gmail.com'];

export function adminEmails(): string[] {
  const fromEnv = (process.env.INVITEO_ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...OWNER_EMAILS, ...fromEnv]));
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.trim().toLowerCase());
}
