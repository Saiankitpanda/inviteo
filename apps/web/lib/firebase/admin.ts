import * as admin from 'firebase-admin';

const projectId =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  'demo-inviteo';

// Server-side emulator mode is independent of the client flag so the data
// layer can stay on the emulator while browser auth runs against the real
// project. Defaults to emulator; set FIREBASE_USE_EMULATOR=false for prod.
const useEmulator = process.env.FIREBASE_USE_EMULATOR !== 'false';

if (useEmulator) {
  process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
  process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
  process.env.FIREBASE_STORAGE_EMULATOR_HOST = process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199';
}

if (!admin.apps.length) {
  const init: admin.AppOptions = {
    projectId,
    storageBucket: `${projectId}.appspot.com`,
  };

  if (!useEmulator) {
    // Production: prefer explicit service-account env vars, fall back to
    // application-default credentials (GOOGLE_APPLICATION_CREDENTIALS).
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    if (clientEmail && privateKey) {
      init.credential = admin.credential.cert({ projectId, clientEmail, privateKey });
    } else {
      init.credential = admin.credential.applicationDefault();
    }
  }

  admin.initializeApp(init);
}

export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminStorage = admin.storage();
