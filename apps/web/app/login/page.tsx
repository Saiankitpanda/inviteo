'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles, Phone, ShieldCheck, UserCheck, Mail } from 'lucide-react';

function LoginInner() {
  const {
    user,
    profile,
    loading: authLoading,
    googleRedirectPending,
    googleAuthError,
    clearGoogleAuthError,
    isGoogleSignedIn,
    signInWithGoogle,
    signInAsDemoUser,
    signUpWithEmail,
    signInWithEmail,
    signInWithPhone,
  } = useAuth();
  const { dict } = useAppTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const googleEntry = searchParams.get('google') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Home Sign in lands on ?google=1 — keep Google as the only primary CTA (no auto-redirect).
  const [showMore, setShowMore] = useState(false);

  const handleGoogle = async () => {
    setError(null);
    clearGoogleAuthError();
    setGoogleLoading(true);
    setShowMore(false);
    try {
      await signInWithGoogle();
      // Popup completes here. Redirect leaves the page before this runs.
      router.replace('/app');
    } catch (err: any) {
      console.warn(err);
      if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
        await signInAsDemoUser(true);
        router.replace('/app');
        return;
      }
      setError(err?.message || 'Google sign-in failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    if (googleEntry) setShowMore(false);
  }, [googleEntry]);

  useEffect(() => {
    if (googleAuthError) setError(googleAuthError);
  }, [googleAuthError]);

  // After a successful popup/redirect, move into the app from the verified card or auto-continue.
  useEffect(() => {
    if (!user || authLoading || googleRedirectPending) return;
    if (googleEntry) {
      // Stay on login briefly so the verified Google card can show, then go to studio.
      const t = window.setTimeout(() => router.replace('/app'), 900);
      return () => window.clearTimeout(t);
    }
  }, [user, authLoading, googleRedirectPending, googleEntry, router]);

  if (authLoading || googleRedirectPending) {
    return (
      <div className="max-w-md mx-auto my-12 px-4 text-center">
        <Card>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-lg font-bold text-foreground">
            {googleRedirectPending ? 'Confirming Google sign-in…' : 'Checking your session…'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {googleRedirectPending
              ? 'Google is verifying your account for inviteo. This only takes a moment.'
              : 'Please wait.'}
          </p>
        </Card>
      </div>
    );
  }

  if (user) {
    const googleEmail =
      user.providerData.find((p) => p.providerId === 'google.com')?.email || user.email;
    const googleName =
      user.providerData.find((p) => p.providerId === 'google.com')?.displayName ||
      user.displayName ||
      profile?.displayName;
    const photo =
      user.providerData.find((p) => p.providerId === 'google.com')?.photoURL || user.photoURL;

    return (
      <div className="max-w-md mx-auto my-12 px-4 text-center">
        <Card>
          {photo ? (
            <img
              src={photo}
              alt=""
              className="mx-auto mb-4 h-16 w-16 rounded-full border border-border object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20 text-success">
              <ShieldCheck className="h-8 w-8" />
            </div>
          )}
          <h2 className="font-serif text-xl font-bold text-foreground">
            {isGoogleSignedIn ? 'Signed in with Google' : 'You are signed in'}
          </h2>
          {isGoogleSignedIn && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
              <ShieldCheck className="h-3.5 w-3.5" />
              Google account verified for inviteo
            </div>
          )}
          <p className="mt-3 text-sm text-muted">
            Welcome,{' '}
            <span className="font-semibold text-foreground">{googleName || 'User'}</span>
          </p>
          {googleEmail && (
            <p className="mt-1 text-xs text-muted" data-testid="google-verified-email">
              {googleEmail}
              {user.emailVerified || isGoogleSignedIn ? ' · verified' : ''}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3">
            <Button variant="primary" onClick={() => router.push('/app')}>
              Continue to Event Studio
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 8) {
      setError('Please enter a valid phone number with country code');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not send OTP');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setError('Please enter the verification code');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Incorrect OTP');
      await signInWithPhone(phone);
      router.push('/app');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password');
      return;
    }
    setError(null);
    setEmailLoading(true);
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      router.push('/app');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError('An account with this email already exists — sign in instead.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Incorrect email or password.');
      } else if (code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else if (code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many attempts — please wait a moment and try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Email/Password sign-in is not enabled in Firebase Console yet. Open Firebase Console → Authentication → Sign-in method → enable Email/Password (and Google).'
        );
      } else {
        setError(err?.message || 'Authentication failed');
      }
    } finally {
      setEmailLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 px-4">
      <Card className="text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-purple-400 flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-primary/20">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold font-serif text-foreground">{dict.auth.welcome}</h1>
        <p className="text-xs text-muted mt-1">{dict.auth.signInSubtitle}</p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-declined/10 text-declined text-xs border border-declined/20">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-3">
          <Button
            variant="primary"
            className="w-full flex items-center justify-center gap-2 min-h-[48px]"
            isLoading={googleLoading || googleRedirectPending}
            onClick={() => void handleGoogle()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            {googleLoading ? 'Opening Google…' : 'Continue with Google'}
          </Button>
          <p className="text-[11px] text-muted">
            Tap once — you&apos;ll open Google, then return signed in to inviteo.
          </p>
          <p className="text-[11px] text-muted leading-relaxed">
            Use{' '}
            <a
              href="https://inviteo-gules.vercel.app/login"
              className="text-primary underline-offset-2 hover:underline"
            >
              inviteo-gules.vercel.app
            </a>{' '}
            (old teo-gules host is offline). Safe sign-in uses only your Google name and email.{' '}
            <Link href="/legal/privacy" className="text-primary underline-offset-2 hover:underline">
              Privacy
            </Link>
            {' · '}
            <Link href="/legal/terms" className="text-primary underline-offset-2 hover:underline">
              Terms
            </Link>
            . If Google says the app isn&apos;t verified, publish OAuth consent as{' '}
            <span className="font-semibold text-foreground">inviteo</span> (Production).
          </p>
        </div>

        {process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' && (
          <div className="mt-6 flex flex-col gap-2 p-3 bg-black/5 dark:bg-white/5 rounded-xl border border-border">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              Local Emulator Instant Login
            </span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  await signInAsDemoUser(true);
                  router.push('/app');
                }}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Host Demo
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  await signInAsDemoUser(false);
                  router.push('/app');
                }}
              >
                Guest Demo
              </Button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="mt-6 text-xs font-semibold text-primary hover:underline"
          onClick={() => setShowMore((v) => !v)}
        >
          {showMore ? 'Hide email & phone options' : 'More ways to sign in'}
        </button>

        {showMore && (
          <>
            <div className="my-5 relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <span className="relative px-3 text-xs uppercase bg-surface text-muted">email or phone</span>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3 text-left">
              <div className="text-center">
                <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  {authMode === 'signin' ? 'Sign in with email' : 'Create your account'}
                </span>
              </div>
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button variant="secondary" className="w-full" type="submit" isLoading={emailLoading}>
                <Mail className="w-3.5 h-3.5" />
                {authMode === 'signin' ? 'Sign in with email' : 'Create account'}
              </Button>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="w-full text-xs text-primary hover:underline text-center"
              >
                {authMode === 'signin' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
              </button>
            </form>

            <div className="mt-6 space-y-3">
              {step === 'phone' ? (
                <form onSubmit={handleSendOtp} className="space-y-3 text-left">
                  <Input
                    label="Phone Number"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={dict.auth.phoneNumberPlaceholder}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                  <Button variant="outline" className="w-full" type="submit" isLoading={loading}>
                    <Phone className="w-3.5 h-3.5" />
                    {dict.auth.sendOtp}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3 text-left">
                  <Input
                    label="SMS Verification Code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder={dict.auth.otpPlaceholder}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                  <Button variant="primary" className="w-full" type="submit" isLoading={loading}>
                    {dict.auth.verifyOtp}
                  </Button>
                  <button
                    type="button"
                    className="text-xs text-muted hover:underline mt-2"
                    onClick={() => setStep('phone')}
                  >
                    Change phone number
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto my-12 text-center text-sm text-muted">Loading sign-in…</div>}>
      <LoginInner />
    </Suspense>
  );
}
