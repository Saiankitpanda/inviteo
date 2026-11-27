'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signOut as fbSignOut,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import { UserProfile } from '@inviteo/domain';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  /** True while Firebase finishes a Google redirect return. */
  googleRedirectPending: boolean;
  googleAuthError: string | null;
  clearGoogleAuthError: () => void;
  /** True when the signed-in user authenticated via Google. */
  isGoogleSignedIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithPhone: (phone: string) => Promise<void>;
  signInAsDemoUser: (asHost?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const GOOGLE_REDIRECT_PENDING_KEY = 'inviteo_google_redirect_pending';
const DEMO_SESSION_KEY = 'inviteo-demo-session';

function buildMockUser(uid: string, name: string, email: string, phone: string | null): User {
  return {
    uid,
    displayName: name,
    email,
    phoneNumber: phone,
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    refreshToken: '',
    tenantId: null,
    delete: async () => {},
    getIdToken: async () => 'demo-token',
    getIdTokenResult: async () => ({} as any),
    reload: async () => {},
    toJSON: () => ({}),
    providerId: 'demo',
  } as unknown as User;
}

function isGoogleUser(user: User | null): boolean {
  if (!user) return false;
  return user.providerData.some((p) => p.providerId === 'google.com');
}

function preferRedirectSignIn(): boolean {
  if (typeof window === 'undefined') return false;
  // Prefer full-page redirect on phones / touch devices / in-app browsers.
  // Vercel COOP still breaks Firebase popup's window.closed handshake for many users,
  // which leaves "Continue with Google" spinning and never signs them in.
  const ua = navigator.userAgent || '';
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isInApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|Twitter|MicroMessenger/i.test(ua);
  return coarse || mobileUa || isInApp;
}

function mapGoogleAuthError(err: { code?: string; message?: string } | null | undefined): string | null {
  if (!err) return null;
  const code = err.code || '';
  const message = err.message || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Google sign-in is not enabled yet. In Firebase Console → Authentication → Sign-in method, enable Google.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This site is not an authorized domain. Add inviteo-gules.vercel.app in Firebase Authentication → Settings → Authorized domains.';
  }
  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/user-cancelled'
  ) {
    return null; // quiet cancel — user can tap again
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with this email using a different sign-in method.';
  }
  if (/not verified|access blocked|unverified|has not completed|access_denied/i.test(message + code)) {
    return 'Google still shows inviteo as unverified. In Google Cloud → OAuth consent screen: set App name to inviteo, add Privacy/Terms URLs, then Publish app (Production). Only keep email/profile scopes. See docs/GOOGLE_OAUTH_VERIFICATION.md.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error during Google sign-in. Check your connection and try again.';
  }
  return message || 'Google sign-in failed. Please try again.';
}

function makeGoogleProvider() {
  // Default GoogleAuthProvider scopes are openid + email + profile (non-sensitive).
  // Do not add extra scopes — sensitive scopes force Google’s long verification review
  // and keep the “unverified / unsafe” interstitial longer.
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

// Server-side profile upsert: demo logins have no real Firebase Auth session,
// so client Firestore writes are denied by rules. The API uses the Admin SDK.
async function upsertProfile(uid: string, data: Record<string, unknown>) {
  try {
    await fetch('/api/users/upsert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, profile: data }),
    });
  } catch (e) {
    console.error('Failed to upsert profile:', e);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleRedirectPending, setGoogleRedirectPending] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  // Restore the local demo session after a page refresh (emulator mode only)
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== 'true') return;
    try {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      if (raw) {
        const demo = JSON.parse(raw) as { uid: string; name: string; email: string; phone: string | null };
        setUser(buildMockUser(demo.uid, demo.name, demo.email, demo.phone));
        fetch(`/api/users/upsert?uid=${encodeURIComponent(demo.uid)}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.success && d.profile) setProfile(d.profile);
          })
          .catch(() => {});
      }
    } catch {
      // ignore corrupted session
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const pending =
      typeof window !== 'undefined' && sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
    if (pending) setGoogleRedirectPending(true);

    (async () => {
      try {
        const result = await getRedirectResult(auth);
        if (cancelled) return;

        if (result?.user) {
          setGoogleAuthError(null);
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          }
          return;
        }

        // No redirect credential. Auth may still land via onAuthStateChanged — wait briefly.
        if (pending) {
          await new Promise((r) => setTimeout(r, 1200));
          if (cancelled) return;
          if (auth.currentUser) {
            setGoogleAuthError(null);
          }
          // Do NOT invent "did not finish" — cancels and back-gestures are common.
          // Only real thrown errors (below) should surface.
        }
      } catch (err: any) {
        console.warn('Google redirect result:', err?.code || err);
        if (!cancelled) {
          const mapped = mapGoogleAuthError(err);
          if (mapped) setGoogleAuthError(mapped);
        }
      } finally {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
        }
        if (!cancelled) setGoogleRedirectPending(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          localStorage.removeItem(DEMO_SESSION_KEY);
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          }
          setGoogleAuthError(null);
          setGoogleRedirectPending(false);
          const cacheKey = `inviteo_profile_${currentUser.uid}`;
          try {
            const cached = sessionStorage.getItem(cacheKey);
            if (cached) setProfile(JSON.parse(cached) as UserProfile);
          } catch {
            // ignore cache parse errors
          }
          const res = await fetch(`/api/users/upsert?uid=${encodeURIComponent(currentUser.uid)}`);
          const data = await res.json();
          if (data.success && data.profile) {
            setProfile(data.profile);
            try {
              sessionStorage.setItem(cacheKey, JSON.stringify(data.profile));
            } catch {
              // ignore quota
            }
          } else {
            const initialProfile: UserProfile = {
              id: currentUser.uid,
              displayName: currentUser.displayName || 'inviteo Host',
              email: currentUser.email || null,
              phoneNumber: currentUser.phoneNumber || null,
              photoURL: currentUser.photoURL || null,
              locale: 'en',
              theme: 'amethyst',
              appearance: 'system',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await upsertProfile(currentUser.uid, initialProfile);
            setProfile(initialProfile);
            try {
              sessionStorage.setItem(cacheKey, JSON.stringify(initialProfile));
            } catch {
              // ignore
            }
          }
        } catch (e) {
          console.error('Failed to load user profile:', e);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setGoogleAuthError(null);
    const provider = makeGoogleProvider();

    const startRedirect = async () => {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
      }
      setGoogleRedirectPending(true);
      await signInWithRedirect(auth, provider);
    };

    // Phones / touch: always redirect (reliable). Desktop: try popup, fall back to redirect.
    if (preferRedirectSignIn()) {
      await startRedirect();
      return;
    }

    try {
      await signInWithPopup(auth, provider);
      setGoogleAuthError(null);
    } catch (err: any) {
      // Any popup failure → full-page redirect so sign-in can still finish
      if (
        err?.code === 'auth/popup-blocked' ||
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request' ||
        err?.code === 'auth/internal-error' ||
        err?.code === 'auth/argument-error'
      ) {
        await startRedirect();
        return;
      }
      const mapped = mapGoogleAuthError(err);
      if (mapped) setGoogleAuthError(mapped);
      throw err;
    }
  };

  const signUpWithEmail = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email.trim(), password);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signInWithPhone = async (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    const uid = `phone_${digits}`;
    const name = `Guest ${digits.slice(-4)}`;
    const userProfile: UserProfile = {
      id: uid,
      displayName: name,
      email: null,
      phoneNumber: `+${digits}`,
      photoURL: null,
      locale: 'en',
      theme: 'amethyst',
      appearance: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await upsertProfile(uid, userProfile);
      setProfile(userProfile);
      localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({ uid, name, email: '', phone: userProfile.phoneNumber })
      );
      setUser(buildMockUser(uid, name, '', userProfile.phoneNumber || null));
    } catch (err) {
      console.error('Error signing in with phone:', err);
      throw err;
    }
  };

  const signInAsDemoUser = async (asHost = true) => {
    const uid = asHost ? 'demo-host-1' : 'demo-guest-1';
    const email = asHost ? 'host@inviteo.local' : 'guest@inviteo.local';
    const name = asHost ? 'Alex (Host Demo)' : 'Sam (Guest Demo)';

    const userProfile: UserProfile = {
      id: uid,
      displayName: name,
      email,
      phoneNumber: asHost ? '+15551234567' : '+15557654321',
      photoURL: null,
      locale: 'en',
      theme: 'amethyst',
      appearance: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await upsertProfile(uid, userProfile);
      setProfile(userProfile);
      localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({ uid, name, email, phone: userProfile.phoneNumber })
      );
      setUser(buildMockUser(uid, name, email, userProfile.phoneNumber || null));
    } catch (err) {
      console.error('Error signing in as demo user:', err);
    }
  };

  const signOut = async () => {
    const uid = user?.uid;
    try {
      await fbSignOut(auth);
    } catch {
      // fallback
    }
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
      if (uid) sessionStorage.removeItem(`inviteo_profile_${uid}`);
      sessionStorage.removeItem('inviteo_notifications_cache');
      sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
    } catch {
      // ignore
    }
    setUser(null);
    setProfile(null);
    setGoogleAuthError(null);
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!profile) return;
    const updated = {
      ...profile,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    const profileId = profile.id || (profile as { uid?: string }).uid || 'demo-host-1';
    await upsertProfile(profileId, updated);
    setProfile(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        googleRedirectPending,
        googleAuthError,
        clearGoogleAuthError: () => setGoogleAuthError(null),
        isGoogleSignedIn: isGoogleUser(user),
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        signInWithPhone,
        signInAsDemoUser,
        signOut,
        updateProfileData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
