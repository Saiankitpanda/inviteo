/**
 * Local emulator seed script.
 * Usage: npm run seed (with emulators running and env pointing to demo project)
 */
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';

const app = initializeApp({ projectId: 'demo-inviteo' });
const db = getFirestore(app);
const auth = getAuth(app);

async function main() {
  const user = await auth.createUser({ uid: 'demo-host', email: 'host@inviteo.local', displayName: 'Demo Host', password: 'password123' }).catch(async (e) => {
    if (e.code === 'auth/uid-already-exists') return auth.getUser('demo-host');
    throw e;
  });

  await db.collection('users').doc(user.uid).set({
    displayName: 'Demo Host',
    locale: 'en',
    appearance: 'system',
    theme: 'amethyst',
    createdAt: new Date().toISOString(),
  }, { merge: true });

  await db.collection('templates').doc('birthday').set({ id: 'birthday', enabled: true, version: 1 }, { merge: true });

  console.log('Seeded demo-inviteo:', { uid: user.uid });
}

main().catch((e) => { console.error(e); process.exit(1); });
