'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signOut as fbSignOut,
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

function mapGoogleAuthError(err: { code?: string; message?: string } | null | undefined): string | null {
  if (!err) return null;
  const code = err.code || '';
  const message = err.message || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Google sign-in is not enabled yet. In Firebase Console → Authentication → Sign-in method, enable Google.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This site is not an authorized domain. Add inviteo-gules.vercel.app (and your custom domain) in Firebase Authentication → Settings → Authorized domains.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled. Tap Continue with Google to try again.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with this email using a different sign-in method.';
  }
  if (/not verified|access blocked|unverified|has not completed/i.test(message)) {
    return 'Google still marks inviteo as unverified. Publish the OAuth consent screen in Google Cloud, then try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error during Google sign-in. Check your connection and try again.';
  }
  return message || 'Google sign-in failed. Please try again.';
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

    // Complete Google redirect sign-in (avoids COOP/popup failures on Vercel)
    (async () => {
      try {
        const result = await getRedirectResult(auth);
        if (cancelled) return;
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          sessionStorage.removeItem('inviteo_google_autostart');
        }
        if (result?.user) {
          setGoogleAuthError(null);
        } else if (pending) {
          // Returned from Google without a credential (user cancelled back-button, etc.)
          setGoogleAuthError('Google sign-in did not finish. Tap Continue with Google to try again.');
        }
      } catch (err: any) {
        console.warn('Google redirect result:', err?.code || err);
        if (!cancelled) {
          setGoogleAuthError(mapGoogleAuthError(err));
        }
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          sessionStorage.removeItem('inviteo_google_autostart');
        }
      } finally {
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
            sessionStorage.removeItem('inviteo_google_autostart');
          }
          setGoogleAuthError(null);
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
    const provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    provider.setCustomParameters({ prompt: 'select_account' });

    // Always use redirect: Vercel/Next COOP breaks Firebase popup's window.closed handshake,
    // which leaves "Continue with Google" spinning forever after the Google window closes.
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
    }
    setGoogleRedirectPending(true);
    await signInWithRedirect(auth, provider);
  };

  // Email/password authentication against the configured Firebase project.
  // After sign-in, onAuthStateChanged loads/creates the profile server-side.
  const signUpWithEmail = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email.trim(), password);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  // Phone session after MSG91 OTP verification. A production-grade version
  // will mint a Firebase custom token once the Admin SDK credential is added.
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
      sessionStorage.removeItem('inviteo_google_autostart');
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
    const profileId = profile.id || profile.uid || 'demo-host-1';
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
