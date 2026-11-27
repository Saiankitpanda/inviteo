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
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithPhone: (phone: string) => Promise<void>;
  signInAsDemoUser: (asHost?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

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

const DEMO_SESSION_KEY = 'inviteo-demo-session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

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
    // Complete Google redirect sign-in (mobile Safari / in-app browsers)
    getRedirectResult(auth).catch((err) => {
      console.warn('Google redirect result:', err?.code || err);
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          localStorage.removeItem(DEMO_SESSION_KEY);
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
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const coarse =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent));
    try {
      if (coarse) {
        await signInWithRedirect(auth, provider);
        return;
      }
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      // Popup blocked / cancelled → fall back to redirect so Google still works
      if (
        err?.code === 'auth/popup-blocked' ||
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request'
      ) {
        await signInWithRedirect(auth, provider);
        return;
      }
      throw err;
    }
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
    // In emulator / demo mode, we use custom token or sign-in with emulator REST API
    const uid = asHost ? 'demo-host-1' : 'demo-guest-1';
    const email = asHost ? 'host@inviteo.local' : 'guest@inviteo.local';
    const name = asHost ? 'Alex (Host Demo)' : 'Sam (Guest Demo)';

    // Directly create or upsert profile in firestore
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
      // Create a mocked User object for the context if client auth is in demo mode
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
    } catch {
      // ignore
    }
    setUser(null);
    setProfile(null);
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
