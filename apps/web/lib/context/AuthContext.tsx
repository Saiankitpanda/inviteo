'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signOut as fbSignOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, db } from '@/lib/firebase/client';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '@inviteo/domain';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInAsDemoUser: (asHost?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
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
            await setDoc(userRef, initialProfile);
            setProfile(initialProfile);
          }
        } catch (e) {
          console.error('Failed to load user profile from Firestore:', e);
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
    await signInWithPopup(auth, provider);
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
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, userProfile, { merge: true });
      setProfile(userProfile);
      // Create a mocked User object for the context if client auth is in demo mode
      setUser({
        uid,
        displayName: name,
        email,
        phoneNumber: userProfile.phoneNumber,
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
      } as unknown as User);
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
    const userRef = doc(db, 'users', profile.id);
    await setDoc(userRef, updated, { merge: true });
    setProfile(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signInWithGoogle,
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
