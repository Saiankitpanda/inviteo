'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles, Phone, ShieldCheck, UserCheck, Mail } from 'lucide-react';
import { auth } from '@/lib/firebase/client';
import { FeedbackState } from '@/components/feedback/FeedbackState';

function safeNextPath(raw: string | null): string {
  if (!raw) return '/app';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/app';
  return raw;
}

function friendlyAuthError(err: any): string {
  const code = err?.code || '';
  if (code === 'auth/unauthorized-domain') {
    return 'This site domain is not authorized in Firebase yet. In Firebase Console → Authentication → Settings → Authorized domains, add inviteo-gules.vercel.app (and localhost), then try again.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google or Email sign-in is not enabled. Firebase Console → Authentication → Sign-in method → enable Email/Password and Google.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked. Allow popups for this site, or try again (we’ll use a full-page Google sign-in).';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled. Tap Sign up with Google again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists — sign in instead.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect email or password.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts — please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error — check your connection and try again.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

function LoginPageInner() {
  const {
    user,
    profile,
    signInWithGoogle,
    signInAsDemoUser,
    signUpWithEmail,
    signInWithEmail,
    signInWithPhone,
    finishGoogleRedirectIfAny,
  } = useAuth();
  const { dict } = useAppTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Finish Google redirect sign-in (popup fallback)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setGoogleLoading(true);
        const finished = await finishGoogleRedirectIfAny();
        if (!cancelled && finished) {
          setInfo('Signed in with Google. Opening your studio…');
          router.push(nextPath);
        }
      } catch (err: any) {
        if (!cancelled) setError(friendlyAuthError(err));
      } finally {
        if (!cancelled) setGoogleLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (user) {
    return (
      <div className="max-w-md mx-auto my-12 text-center">
        <Card>
          <div className="w-16 h-16 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold font-serif">You are signed in</h2>
          <p className="text-sm text-muted mt-2">
            Welcome back,{' '}
            <span className="font-semibold text-foreground">
              {profile?.displayName || user.displayName || user.email || 'User'}
            </span>
          </p>
          {profile?.defaultDriveAlbumUrl && (
            <p className="text-xs text-success mt-2">Photo upload Drive folder is ready for your events.</p>
          )}
          <div className="mt-6 flex flex-col gap-3">
            <Button variant="primary" onClick={() => router.push(nextPath)}>
              Go to Event Studio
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
      router.push(nextPath);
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
    setInfo(null);
    setEmailLoading(true);
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(email, password);
        setInfo('Account created. Tip: use Sign up with Google next time to auto-create a photo Drive folder.');
      } else {
        await signInWithEmail(email, password);
      }
      router.push(nextPath);
    } catch (err: any) {
      setError(friendlyAuthError(err));
    } finally {
      setEmailLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setInfo(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      // Redirect path navigates away; popup path leaves currentUser set.
      if (auth.currentUser) {
        setInfo('Creating your account and photo Drive folder…');
        router.push(nextPath);
      }
    } catch (err: any) {
      console.warn(err);
      if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
        await signInAsDemoUser(true);
        router.push(nextPath);
        return;
      }
      setError(friendlyAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 px-4">
      <Card className="text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-purple-400 flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-primary/20">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold font-serif text-foreground">{dict.auth.welcome}</h1>
        <p className="text-xs text-muted mt-1">
          {authMode === 'signup'
            ? 'Create an account — Google signup also sets up a shared Drive folder for guest photos.'
            : dict.auth.signInSubtitle}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-declined/10 text-declined text-xs border border-declined/20 text-left">
            {error}
          </div>
        )}
        {info && (
          <div className="mt-4 p-3 rounded-xl bg-success/10 text-success text-xs border border-success/20 text-left">
            {info}
          </div>
        )}

        {/* Google first — primary signup path */}
        <Button
          variant="primary"
          className="w-full flex items-center justify-center gap-2 mt-6 mb-2"
          isLoading={googleLoading}
          onClick={handleGoogle}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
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
          {authMode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
        </Button>
        <p className="text-[11px] text-muted mb-4">
          Google signup automatically creates a Drive folder guests can upload photos to.
        </p>

        <div className="my-4 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <span className="relative px-3 text-xs uppercase bg-canvas text-muted">or email</span>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-3 text-left">
          <div className="text-center">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              {authMode === 'signin' ? 'Sign in with email' : 'Create with email'}
            </span>
          </div>
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button variant="secondary" className="w-full" type="submit" isLoading={emailLoading}>
            <Mail className="w-3.5 h-3.5" />
            {authMode === 'signin' ? 'Sign in' : 'Create account'}
          </Button>
          <button
            type="button"
            onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
            className="w-full text-xs text-primary hover:underline text-center"
          >
            {authMode === 'signin' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
          </button>
        </form>

        {process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' && (
          <div className="mt-6 flex flex-col gap-2 p-3 bg-black/5 dark:bg-white/5 rounded-xl border border-border">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              Local Emulator Instant Login
            </span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  await signInAsDemoUser(true);
                  router.push(nextPath);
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
                  router.push(nextPath);
                }}
              >
                Guest Demo
              </Button>
            </div>
          </div>
        )}

        <div className="my-6 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <span className="relative px-3 text-xs uppercase bg-canvas text-muted">or phone</span>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-3">
            <Input
              label="Phone Number"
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
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <Input
              label="SMS Verification Code"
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
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<FeedbackState variant="loading" title="Opening sign-in..." />}>
      <LoginPageInner />
    </Suspense>
  );
}
