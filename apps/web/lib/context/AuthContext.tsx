'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signOut as fbSignOut,
  signInWithPopup,
  signInWithRedirect,
  signInWithCredential,
  getRedirectResult,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithCustomToken,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import { isDeveloperEnvironment } from '@/lib/developerAccess';
import {
  accessTokenFromCredential,
  buildInviteoGoogleProvider,
  cacheGoogleAccessToken,
  clearGoogleConnection,
  googleErrorCode,
  preloadGoogleIdentity,
  readGoogleLoginHint,
  requestGoogleLoginAccessToken,
  requestGoogleLoginIdToken,
  saveGoogleLoginHint,
  shouldFallbackFromGoogleIdPrompt,
} from '@/lib/googleOAuth';
import { browserShouldUseGoogleIdentityPopup } from '@/lib/googleSignInMode';
import { UserProfile } from '@inviteo/domain';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  googleRedirectPending: boolean;
  googleAuthError: string | null;
  clearGoogleAuthError: () => void;
  isGoogleSignedIn: boolean;
  signInWithGoogle: (opts?: { forceRedirect?: boolean }) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithPhone: (phone: string) => Promise<void>;
  signInWithVerifiedPhone: (customToken: string) => Promise<void>;
  signInAsDemoUser: (asHost?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const GOOGLE_REDIRECT_PENDING_KEY = 'inviteo_google_redirect_pending';
const GOOGLE_RETURN_TO_KEY = 'inviteo_google_return_to';
const GOOGLE_HOST_SCOPE_KEY = 'inviteo_google_host_scope';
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
    return 'Google sign-in is not enabled yet. Enable Google in Firebase Authentication → Sign-in method.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This site is not authorized. Add www.inviteo.me and inviteo.me under Firebase Authentication → Settings → Authorized domains.';
  }
  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/user-cancelled' ||
    code === 'auth/missing-or-invalid-nonce' ||
    code === 'auth/no-auth-event'
  ) {
    return null;
  }
  // Common when browser storage was cleared mid-redirect — ask user to tap once more.
  if (code === 'auth/missing-initial-state' || code === 'auth/redirect-cancelled-by-user') {
    return 'Google sign-in was interrupted. Tap Continue with Google once more.';
  }
  if (/not verified|access blocked|unverified|has not completed|access_denied/i.test(message + code)) {
    return 'Google still shows inviteo as unverified. Publish OAuth consent (Production) and keep only email/profile scopes.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error during Google sign-in. Check your connection and try again.';
  }
  if (code === 'google_loading') {
    return 'Google is still loading. Tap Continue with Google again.';
  }
  if (code === 'popup_blocked' || code === 'popup_failed_to_open' || code === 'auth/popup-blocked') {
    return 'Allow popups for www.inviteo.me, then tap Continue with Google again.';
  }
  if (code === 'popup_closed') {
    return 'Google closed before inviteo could save your account. Tap Continue with Google and press Continue.';
  }
  if (code === 'auth/invalid-credential' || code === 'google_session') {
    return 'Google confirmed you, but inviteo could not keep the account. Tap Continue with Google again.';
  }
  return message || 'Google sign-in failed. Please try again.';
}

async function establishGoogleSession(tokens: { idToken?: string | null; accessToken?: string | null }) {
  const { idToken, accessToken } = tokens;
  if (idToken) {
    try {
      const cred = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
      if (cred.user) {
        saveGoogleLoginHint(cred.user.email);
        return cred.user;
      }
    } catch (err) {
      console.warn('Google ID token sign-in:', googleErrorCode(err));
    }
  }
  if (accessToken && !auth.currentUser) {
    try {
      const cred = await signInWithCredential(auth, GoogleAuthProvider.credential(null, accessToken));
      if (cred.user) {
        saveGoogleLoginHint(cred.user.email);
        return cred.user;
      }
    } catch (err) {
      console.warn('Google access token sign-in:', googleErrorCode(err));
    }
  }
  if (auth.currentUser) return auth.currentUser;
  if (!idToken && !accessToken) {
    throw Object.assign(new Error('Google did not return an account.'), { code: 'missing_token' });
  }
  const res = await fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: idToken || undefined, accessToken: accessToken || undefined }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success || typeof data.customToken !== 'string') {
    throw Object.assign(new Error(data.error || 'Could not save your Google account on inviteo.'), {
      code: 'google_session',
    });
  }
  const cred = await signInWithCustomToken(auth, data.customToken);
  saveGoogleLoginHint(cred.user?.email || data.email);
  return cred.user;
}

function makeLoginGoogleProvider(includeWorkspace = false) {
  // Host sign-in includes Drive + Calendar in the SAME consent so Meet/Drive
  // generation never pops up later. Guests (next=/i/…) stay basic-scope and
  // never see the extended consent or the unverified-app warning.
  return buildInviteoGoogleProvider(readGoogleLoginHint(), includeWorkspace);
}

async function loadStoredProfile(uid: string): Promise<UserProfile | null> {
  try {
    const res = await fetch(`/api/users/upsert?uid=${encodeURIComponent(uid)}`);
    const data = await res.json();
    if (res.ok && data.success && data.profile) return data.profile as UserProfile;
  } catch (e) {
    console.error('Failed to load profile:', e);
  }
  return null;
}

async function upsertProfile(uid: string, data: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch('/api/users/upsert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, profile: data }),
    });
    const body = await res.json().catch(() => ({}));
    return res.ok && body.success !== false;
  } catch (e) {
    console.error('Failed to upsert profile:', e);
    return false;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleRedirectPending, setGoogleRedirectPending] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  const restoreDemoUser = () => {
    const allowDemo =
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' || isDeveloperEnvironment();
    if (!allowDemo) return false;
    try {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      if (!raw) return false;
      const demo = JSON.parse(raw) as { uid: string; name: string; email: string; phone: string | null };
      if (!demo?.uid) return false;
      setUser(buildMockUser(demo.uid, demo.name, demo.email, demo.phone));
      fetch(`/api/users/upsert?uid=${encodeURIComponent(demo.uid)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.success && d.profile) setProfile(d.profile);
        })
        .catch(() => {});
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    preloadGoogleIdentity();
  }, []);

  // Complete Google redirect return (same-origin authDomain + /__/auth proxy).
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
          // Save the Drive+Calendar token for host sign-ins so Meet/Drive
          // generation stays silent after the redirect return.
          try {
            if (sessionStorage.getItem(GOOGLE_HOST_SCOPE_KEY) === '1') {
              cacheGoogleAccessToken(accessTokenFromCredential(result), result.user.email);
            }
            sessionStorage.removeItem(GOOGLE_HOST_SCOPE_KEY);
          } catch {
            // ignore
          }
          setGoogleAuthError(null);
          return;
        }
        if (pending) {
          // Give persistence a moment; onAuthStateChanged may still hydrate the user.
          await new Promise((r) => setTimeout(r, 800));
          if (!cancelled && !auth.currentUser) {
            // Stay quiet — user may have pressed Back from Google.
          }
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
      if (currentUser) {
        setUser(currentUser);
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
            // ignore
          }
          const res = await fetch(`/api/users/upsert?uid=${encodeURIComponent(currentUser.uid)}`);
          const data = await res.json();
          if (data.success && data.profile) {
            setProfile(data.profile);
            try {
              sessionStorage.setItem(cacheKey, JSON.stringify(data.profile));
            } catch {
              // ignore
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
      } else if (restoreDemoUser()) {
        setLoading(false);
        return;
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (opts?: { forceRedirect?: boolean }) => {
    setGoogleAuthError(null);
    if (auth.currentUser) return;

    // Hosts (signing in to create/manage) get Drive + Calendar in the same
    // consent; guests returning to an invite keep the basic scopes only.
    let hostFlow = true;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const next = params.get('next');
      if (next && next.startsWith('/i/')) hostFlow = false;
      const returnTo =
        next && next.startsWith('/') && !next.startsWith('//') ? next : '/app';
      sessionStorage.setItem(GOOGLE_RETURN_TO_KEY, returnTo);
    }
    const provider = makeLoginGoogleProvider(hostFlow);

    // Safari, Firefox, and iPhone lose the session when Google returns through
    // inviteo-2411.firebaseapp.com. Open Google on www.inviteo.me instead.
    // Chrome keeps the Firebase popup. In-app browsers still use redirect.
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    if (browserShouldUseGoogleIdentityPopup(ua)) {
      try {
        let idToken: string | null = null;
        let accessToken: string | null = null;
        try {
          idToken = await requestGoogleLoginIdToken();
        } catch (err: any) {
          const code = err?.code || '';
          if (!shouldFallbackFromGoogleIdPrompt(code)) throw err;
          accessToken = await requestGoogleLoginAccessToken(hostFlow);
        }
        setGoogleRedirectPending(true);
        await establishGoogleSession({ idToken, accessToken });
        setGoogleAuthError(null);
        setGoogleRedirectPending(false);
        return;
      } catch (err: any) {
        setGoogleRedirectPending(false);
        const code = err?.code || '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'access_denied') {
          const mapped =
            mapGoogleAuthError(err) ||
            'Google closed before inviteo could save your account. Tap Continue with Google and press Continue.';
          setGoogleAuthError(mapped);
          throw Object.assign(new Error(mapped), { code: code || 'popup_closed' });
        }
        const mapped = mapGoogleAuthError(err);
        if (mapped) setGoogleAuthError(mapped);
        if (code === 'popup_closed') {
          throw Object.assign(new Error(mapped || 'Google closed before inviteo could save your account.'), { code });
        }
        throw err;
      }
    }

    const preferRedirect =
      Boolean(opts?.forceRedirect) ||
      /FBAN|FBAV|Instagram|Line\//i.test(ua) ||
      /Android.+wv\)/i.test(ua);

    if (!preferRedirect) {
      try {
        setGoogleRedirectPending(true);
        const cred = await signInWithPopup(auth, provider);
        if (cred?.user) {
          saveGoogleLoginHint(cred.user.email);
          if (hostFlow) {
            // The popup token already carries Drive + Calendar; save it so
            // Generate Meet / Auto-create Drive resolve without any popup.
            cacheGoogleAccessToken(accessTokenFromCredential(cred), cred.user.email);
          }
          setGoogleAuthError(null);
          setGoogleRedirectPending(false);
          return;
        }
      } catch (err: any) {
        const code = err?.code || '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          setGoogleRedirectPending(false);
          return;
        }
        if (code !== 'auth/popup-blocked') {
          setGoogleRedirectPending(false);
          const mapped = mapGoogleAuthError(err);
          if (mapped) setGoogleAuthError(mapped);
          throw err;
        }
        // Popup blocked — fall through to full-page redirect.
        console.warn('Google popup blocked, falling back to redirect');
      }
    }

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
      sessionStorage.setItem(GOOGLE_HOST_SCOPE_KEY, hostFlow ? '1' : '0');
    }
    setGoogleRedirectPending(true);
    await signInWithRedirect(auth, provider);
  };

  const signUpWithEmail = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email.trim(), password);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signInWithVerifiedPhone = async (customToken: string) => {
    await signInWithCustomToken(auth, customToken);
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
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
      localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({ uid, name, email: '', phone: userProfile.phoneNumber })
      );
      setUser(buildMockUser(uid, name, '', userProfile.phoneNumber || null));
      const existing = await loadStoredProfile(uid);
      if (existing) {
        setProfile(existing);
        return;
      }
      await upsertProfile(uid, userProfile);
      setProfile(userProfile);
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

    localStorage.setItem(
      DEMO_SESSION_KEY,
      JSON.stringify({ uid, name, email, phone: userProfile.phoneNumber })
    );
    setUser(buildMockUser(uid, name, email, userProfile.phoneNumber || null));
    try {
      const existing = await loadStoredProfile(uid);
      if (existing) {
        setProfile(existing);
        return;
      }
      await upsertProfile(uid, userProfile);
      setProfile(userProfile);
    } catch (err) {
      console.error('Error signing in as demo user:', err);
      setProfile(userProfile);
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
      sessionStorage.removeItem(GOOGLE_RETURN_TO_KEY);
      clearGoogleConnection();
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
    const saved = await upsertProfile(profileId, updated);
    if (!saved) throw new Error('Could not save your profile. Please try again.');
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
        signInWithVerifiedPhone,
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

export { GOOGLE_RETURN_TO_KEY };
