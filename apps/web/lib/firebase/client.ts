import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  Auth,
} from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, Firestore } from 'firebase/firestore';
import { getStorage, connectStorageEmulator, FirebaseStorage } from 'firebase/storage';

function resolveAuthDomain(): string {
  const fromEnv = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'demo-inviteo.firebaseapp.com';
  if (typeof window === 'undefined') return fromEnv;
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') return fromEnv;

  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return fromEnv;

  // Same-origin auth domain (Next rewrites /__/auth/* → Firebase).
  // Fixes Google redirect signup when app is on Vercel and auth was on firebaseapp.com.
  return host;
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'fake-api-key',
  authDomain: resolveAuthDomain(),
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-inviteo',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'demo-inviteo.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:123456789:web:abcdef',
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

if (typeof window !== 'undefined') {
  try {
    auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    auth = getAuth(app);
  }
} else {
  auth = getAuth(app);
}

db = getFirestore(app);
storage = getStorage(app);

if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
  const g = window as unknown as { _firebaseEmulatorsConnected?: boolean };
  if (!g._firebaseEmulatorsConnected) {
    try {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      connectStorageEmulator(storage, '127.0.0.1', 9199);
      g._firebaseEmulatorsConnected = true;
      console.log('⚡ Connected to Firebase Emulator Suite');
    } catch (e) {
      console.warn('Firebase emulator connection notice:', e);
    }
  }
}

export { app, auth, db, storage };
