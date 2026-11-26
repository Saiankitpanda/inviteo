import * as admin from 'firebase-admin';
import fs from 'fs';

const projectId =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  'inviteo-2411';

// Never point Admin SDK at emulators on Vercel — invitations must use real Firestore.
const onServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

// Server-side emulator mode is independent of the client flag so the data
// layer can stay on the emulator while browser auth runs against the real
// project.
const useEmulator =
  !onServerless &&
  (process.env.FIREBASE_USE_EMULATOR === 'true' ||
    (Boolean(process.env.FIRESTORE_EMULATOR_HOST) &&
      !process.env.GOOGLE_APPLICATION_CREDENTIALS &&
      !process.env.FIREBASE_PRIVATE_KEY &&
      !process.env.FIREBASE_SERVICE_ACCOUNT_JSON));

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

function loadServiceAccount(): admin.ServiceAccount | null {
  // 1) Single JSON env (recommended for Vercel)
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as admin.ServiceAccount & { private_key?: string };
      if (parsed.private_key?.includes('\\n')) {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      return parsed;
    } catch (err) {
      throw new Error(
        `FIREBASE_SERVICE_ACCOUNT_JSON is set but invalid JSON: ${(err as Error).message}`
      );
    }
  }

  // 2) Split env vars
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')?.trim();
  if (clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey,
    };
  }

  // 3) Local file path (never commit the file)
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (credPath && fs.existsSync(credPath)) {
    try {
      return JSON.parse(fs.readFileSync(credPath, 'utf8')) as admin.ServiceAccount;
    } catch (err) {
      throw new Error(
        `Failed to read GOOGLE_APPLICATION_CREDENTIALS (${credPath}): ${(err as Error).message}`
      );
    }
  }

  return null;
}

if (!admin.apps.length) {
  const init: admin.AppOptions = {
    projectId,
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
  };

  if (!useEmulator) {
    const serviceAccount = loadServiceAccount();
    if (serviceAccount) {
      init.credential = admin.credential.cert(serviceAccount);
    } else if (onServerless) {
      throw new Error(
        'Firebase Admin credentials missing on Vercel. Set FIREBASE_SERVICE_ACCOUNT_JSON (full service-account JSON) or FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY in Project Settings → Environment Variables, then redeploy.'
      );
    } else {
      // Local fallback only — fails with a clear ADC message if unset.
      try {
        init.credential = admin.credential.applicationDefault();
      } catch {
        throw new Error(
          'Firebase Admin credentials missing. Add FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY to apps/web/.env.local (from your *-firebase-adminsdk-*.json), or set GOOGLE_APPLICATION_CREDENTIALS to that file path.'
        );
      }
    }
  }

  admin.initializeApp(init);
}

export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminStorage = admin.storage();
