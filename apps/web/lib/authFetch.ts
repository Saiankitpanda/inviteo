import { auth } from '@/lib/firebase/client';
import { isDeveloperEnvironment } from '@/lib/developerAccess';

const DEMO_SESSION_KEY = 'inviteo-demo-session';

/**
 * Wrapper around fetch() that automatically attaches the Firebase ID token
 * (or demo session token in emulator mode) for authenticated API requests.
 */
export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});

  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const token = await currentUser.getIdToken();
      headers.set('Authorization', `Bearer ${token}`);
    } else if (
      typeof window !== 'undefined' &&
      (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' || isDeveloperEnvironment())
    ) {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      if (raw) {
        const demo = JSON.parse(raw) as { uid?: string };
        headers.set('Authorization', 'Bearer demo-token');
        if (demo.uid) headers.set('x-inviteo-demo-uid', demo.uid);
      }
    }
  } catch {
    // Proceed without token; server enforces 401 where required
  }

  return fetch(input, { ...init, headers });
}
