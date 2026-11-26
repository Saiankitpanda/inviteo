import * as admin from 'firebase-admin';

const projectId =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  'inviteo-2411';

// Never point Admin SDK at emulators on Vercel — invitations must use real Firestore.
const onServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

// Server-side emulator mode is independent of the client flag so the data
// layer can stay on the emulator while browser auth runs against the real
// project. Defaults to emulator if FIREBASE_USE_EMULATOR is true; otherwise checks credentials.
const useEmulator =
  !onServerless &&
  (process.env.FIREBASE_USE_EMULATOR === 'true' ||
    (Boolean(process.env.FIRESTORE_EMULATOR_HOST) &&
      !process.env.GOOGLE_APPLICATION_CREDENTIALS &&
      !process.env.FIREBASE_PRIVATE_KEY));

if (useEmulator) {
  process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
  process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
  process.env.FIREBASE_STORAGE_EMULATOR_HOST = process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199';
} else if (onServerless) {
  // Clear accidental emulator hosts from env so Admin SDK hits production.
  delete process.env.FIRESTORE_EMULATOR_HOST;
  delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
  delete process.env.FIREBASE_STORAGE_EMULATOR_HOST;
}

if (!admin.apps.length) {
  const init: admin.AppOptions = {
    projectId,
    storageBucket: `${projectId}.appspot.com`,
  };

  if (!useEmulator) {
    // Production: Automatically detects GOOGLE_APPLICATION_CREDENTIALS
    // or explicit service-account environment variables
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
