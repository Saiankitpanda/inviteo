'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signOut as fbSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  type UserCredential,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import { UserProfile } from '@inviteo/domain';
import {
  accessTokenFromCredential,
  consumeGoogleRedirectResult,
  createSharedPhotoAlbumFolderWithToken,
  signInWithGooglePopupOrRedirect,
} from '@/lib/googleDriveAlbum';
import { cacheGoogleAccessToken } from '@/lib/googleOAuth';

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
  finishGoogleRedirectIfAny: () => Promise<boolean>;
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
    const res = await fetch('/api/users/upsert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, profile: data }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.success === false) {
      console.error('Failed to upsert profile:', json?.error || res.statusText);
      return null;
    }
    return (json?.profile as UserProfile) || null;
  } catch (e) {
    console.error('Failed to upsert profile:', e);
    return null;
  }
}

async function ensureDefaultDriveAlbum(
  credential: UserCredential,
  existingProfile?: UserProfile | null
): Promise<{ url?: string; folderId?: string }> {
  if (existingProfile?.defaultDriveAlbumUrl) {
    return {
      url: String(existingProfile.defaultDriveAlbumUrl),
      folderId: existingProfile.defaultDriveFolderId
        ? String(existingProfile.defaultDriveFolderId)
        : undefined,
    };
  }
  const accessToken = accessTokenFromCredential(credential);
  if (!accessToken) return {};
  try {
    const display =
      credential.user.displayName ||
      credential.user.email?.split('@')[0] ||
      'inviteo';
    const { url, folderId } = await createSharedPhotoAlbumFolderWithToken(
      accessToken,
      `${display} — inviteo Photos`
    );
    return { url, folderId };
  } catch (err) {
    console.warn('[auth] Could not auto-create Drive album on signup:', err);
    return {};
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
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const res = await fetch(`/api/users/upsert?uid=${encodeURIComponent(currentUser.uid)}`);
          const data = await res.json();
          if (data.success && data.profile) {
            setProfile(data.profile);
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

  const hydrateProfileAfterGoogle = async (credential: UserCredential) => {
    const currentUser = credential.user;
    // Cache Google token immediately so Drive/Meet don't re-prompt this session
    cacheGoogleAccessToken(accessTokenFromCredential(credential));

    let existing: UserProfile | null = null;
    try {
      const res = await fetch(`/api/users/upsert?uid=${encodeURIComponent(currentUser.uid)}`);
      const data = await res.json();
      if (data.success && data.profile) existing = data.profile;
    } catch {
      // ignore — we'll create
    }

    // Show the user as signed-in immediately — Drive album runs in the background
    const initialProfile: UserProfile = {
      id: currentUser.uid,
      displayName: currentUser.displayName || existing?.displayName || 'inviteo Host',
      email: currentUser.email || existing?.email || null,
      phoneNumber: currentUser.phoneNumber || existing?.phoneNumber || null,
      photoURL: currentUser.photoURL || existing?.photoURL || null,
      locale: existing?.locale || 'en',
      theme: (existing as any)?.theme || 'amethyst',
      appearance: existing?.appearance || 'system',
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(existing?.defaultDriveAlbumUrl
        ? {
            defaultDriveAlbumUrl: existing.defaultDriveAlbumUrl,
            defaultDriveFolderId: existing.defaultDriveFolderId,
          }
        : {}),
    };

    setUser(currentUser);
    setProfile(initialProfile);
    void upsertProfile(currentUser.uid, initialProfile);

    void (async () => {
      try {
        const drive = await ensureDefaultDriveAlbum(credential, existing);
        if (!drive.url) return;
        const withDrive = {
          ...initialProfile,
          defaultDriveAlbumUrl: drive.url,
          defaultDriveFolderId: drive.folderId,
          updatedAt: new Date().toISOString(),
        };
        const saved = await upsertProfile(currentUser.uid, withDrive);
        setProfile(saved || withDrive);
      } catch (err) {
        console.warn('[auth] Background Drive album setup skipped:', err);
      }
    })();
  };

  const signInWithGoogle = async () => {
    const { result, redirected } = await signInWithGooglePopupOrRedirect();
    if (redirected) {
      // Browser navigates away; login page will finish via finishGoogleRedirectIfAny.
      return;
    }
    if (result) {
      await hydrateProfileAfterGoogle(result);
    }
  };

  const finishGoogleRedirectIfAny = async () => {
    const result = await consumeGoogleRedirectResult();
    if (!result) return false;
    await hydrateProfileAfterGoogle(result);
    return true;
  };

  // Email/password authentication against the configured Firebase project.
  // After sign-in, onAuthStateChanged loads/creates the profile server-side.
  const signUpWithEmail = async (email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const name = email.trim().split('@')[0] || 'inviteo Host';
    try {
      await updateProfile(cred.user, { displayName: name });
    } catch {
      // non-fatal
    }
    const initialProfile: UserProfile = {
      id: cred.user.uid,
      displayName: name,
      email: cred.user.email,
      phoneNumber: null,
      photoURL: null,
      locale: 'en',
      theme: 'amethyst',
      appearance: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const saved = await upsertProfile(cred.user.uid, initialProfile);
    setProfile(saved || initialProfile);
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
    try {
      await fbSignOut(auth);
    } catch {
      // fallback
    }
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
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
        finishGoogleRedirectIfAny,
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
