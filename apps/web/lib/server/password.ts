import crypto from 'crypto';

const KEY_LEN = 64;

/**
 * Hashes an event access password with a random 16-byte salt using scrypt.
 * Format: scrypt$<saltHex>$<derivedHex>
 */
export function hashEventPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, KEY_LEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/**
 * Verifies a plaintext password against a stored scrypt hash in constant time.
 */
export function verifyEventPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, KEY_LEN);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Computes an HMAC token for the HttpOnly unlock cookie so guests cannot forge unlock state.
 */
export function signUnlockCookie(token: string, eventId: string): string {
  const secret = process.env.FIREBASE_PRIVATE_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'inviteo-local-unlock-secret';
  return crypto.createHmac('sha256', secret).update(`${token}:${eventId}`).digest('hex');
}

export function verifyUnlockCookie(cookieVal: string | undefined, token: string, eventId: string): boolean {
  if (!cookieVal) return false;
  const expected = signUnlockCookie(token, eventId);
  try {
    const a = Buffer.from(cookieVal, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
