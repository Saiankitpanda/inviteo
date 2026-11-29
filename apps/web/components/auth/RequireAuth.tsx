'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { auth } from '@/lib/firebase/client';
import { authGate } from '@/lib/authGate';
import { isDeveloperEnvironment } from '@/lib/developerAccess';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

/**
 * Blocks host workspace routes until a real Firebase Auth session exists.
 * Demo users are only allowed when the Firebase emulator flag is on.
 */
export function RequireAuth({
  children,
  purpose = 'continue',
}: {
  children: React.ReactNode;
  purpose?: string;
}) {
  const { user, loading, signInAsDemoUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || '/app';
  const emulator = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true';
  const developer = isDeveloperEnvironment();
  // Block only demo-* accounts in production. Google/email Firebase users and
  // phone OTP sessions (uid phone_*) may enter the host workspace.
  const isDemoOnly = Boolean(user?.uid?.startsWith('demo-'));
  const reactSignedIn = Boolean(user && (emulator || developer || !isDemoOnly));
  const firebaseSignedIn = Boolean(auth.currentUser);
  const gate = authGate(loading, reactSignedIn, firebaseSignedIn);

  useEffect(() => {
    if (gate !== 'allow') return;
    try {
      sessionStorage.removeItem('inviteo_google_attempt');
    } catch {
      // ignore
    }
  }, [gate]);

  useEffect(() => {
    if (gate !== 'login') return;
    if (developer) {
      void signInAsDemoUser(true);
      return;
    }
    const next = encodeURIComponent(pathname);
    router.replace(`/login?next=${next}`);
  }, [gate, developer, pathname, router, signInAsDemoUser]);

  if (gate === 'wait') {
    return <FeedbackState variant="loading" title="Checking your account..." />;
  }

  if (gate === 'login') {
    if (developer) {
      return <FeedbackState variant="loading" title="Opening the developer workspace..." />;
    }
    return (
      <div className="max-w-md mx-auto my-12 px-4">
        <Card className="text-center space-y-4">
          <h1 className="text-xl font-serif font-bold text-foreground">Sign in required</h1>
          <p className="text-sm text-muted">
            You need an inviteo account to {purpose}. Sign in with Google or email so your events are saved in Firebase.
          </p>
          <Link href={`/login?next=${encodeURIComponent(pathname)}`}>
            <Button variant="primary" className="w-full">
              Sign in to continue
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
