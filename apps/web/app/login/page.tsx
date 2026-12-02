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
import { isDeveloperEnvironment } from '@/lib/developerAccess';
import { browserShouldUseGoogleIdentityPopup } from '@/lib/googleSignInMode';
import { auth } from '@/lib/firebase/client';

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
    signInWithVerifiedPhone,
  } = useAuth();
  const { dict, tr } = useAppTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const googleEntry = searchParams.get('google') === '1';
  const nextParam = searchParams.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Home Sign in lands on ?google=1 — keep Google as the only primary CTA.
  const [showMore, setShowMore] = useState(false);
  const [googleAutoStarted, setGoogleAutoStarted] = useState(false);

  const resolveReturnTo = () => {
    if (nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')) {
      return nextParam;
    }
    try {
      const stored = sessionStorage.getItem('inviteo_google_return_to');
      if (stored && stored.startsWith('/') && !stored.startsWith('//')) return stored;
    } catch {
      // ignore
    }
    return '/app';
  };

  const goToApp = () => {
    const returnTo = resolveReturnTo();
    try {
      sessionStorage.removeItem('inviteo_google_return_to');
    } catch {
      // ignore
    }
    // Full load so Safari reads the saved session instead of bouncing back here.
    window.location.assign(returnTo);
  };

  useEffect(() => {
    if (auth.currentUser) return;
    try {
      if (sessionStorage.getItem('inviteo_google_attempt') === '1') {
        sessionStorage.removeItem('inviteo_google_attempt');
        setError(tr('Your Google account did not stay signed in. Tap Continue with Google, then tap Continue on the Google card.', "आपका Google अकाउंट साइन इन नहीं रह पाया। 'Google के साथ जारी रखें' पर टैप करें, फिर Google कार्ड पर 'जारी रखें' पर टैप करें।"));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleGoogle = async (opts?: { forceRedirect?: boolean }) => {
    setError(null);
    clearGoogleAuthError();
    setGoogleLoading(true);
    setShowMore(false);
    try {
      sessionStorage.setItem('inviteo_google_attempt', '1');
    } catch {
      // ignore
    }
    try {
      await signInWithGoogle(opts);
      // A saved Firebase session means signup finished. Leave this screen.
      if (auth.currentUser) {
        goToApp();
        return;
      }
      try {
        sessionStorage.removeItem('inviteo_google_attempt');
      } catch {
        // ignore
      }
      setError(
        tr(
          'Your Google account did not stay signed in. Tap Continue with Google, then tap Continue on the Google card.',
          "आपका Google अकाउंट साइन इन नहीं रह पाया। 'Google के साथ जारी रखें' पर टैप करें, फिर Google कार्ड पर 'जारी रखें' पर टैप करें।",
        ),
      );
      setGoogleLoading(false);
    } catch (err: any) {
      console.warn(err);
      if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
        await signInAsDemoUser(true);
        router.replace(resolveReturnTo());
        return;
      }
      setError(err?.message || tr('Google sign-in failed. Please try again.', 'Google साइन-इन नहीं हो सका। कृपया दोबारा कोशिश करें।'));
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    if (googleEntry) setShowMore(false);
  }, [googleEntry]);

  // Persist deep-link destination for Google return / Enter button.
  useEffect(() => {
    if (!nextParam || !nextParam.startsWith('/') || nextParam.startsWith('//')) return;
    try {
      sessionStorage.setItem('inviteo_google_return_to', nextParam);
    } catch {
      // ignore
    }
  }, [nextParam]);

  // Home "Sign In" (?google=1) starts Google automatically via redirect
  // (popup would be blocked after a navigation loses the user gesture).
  // Safari and Firefox need the tap itself, so the Google window stays on inviteo.me.
  useEffect(() => {
    if (!isDeveloperEnvironment() || authLoading || user) return;
    void signInAsDemoUser(true);
  }, [authLoading, user, signInAsDemoUser]);

  useEffect(() => {
    if (isDeveloperEnvironment()) return;
    if (!googleEntry || googleAutoStarted || authLoading || user || googleRedirectPending) return;
    if (browserShouldUseGoogleIdentityPopup(navigator.userAgent)) return;
    setGoogleAutoStarted(true);
    void handleGoogle({ forceRedirect: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleEntry, googleAutoStarted, authLoading, user, googleRedirectPending]);

  useEffect(() => {
    if (googleAuthError) {
      setError(googleAuthError);
      setGoogleLoading(false);
    }
  }, [googleAuthError]);

  // A saved Firebase user leaves even if React has not caught up yet.
  const firebaseUid = auth.currentUser?.uid || null;
  useEffect(() => {
    if (!user && !firebaseUid) return;
    if (authLoading && !firebaseUid) return;
    goToApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- enter once per signed-in session on this page
  }, [user?.uid, authLoading, firebaseUid]);

  if (auth.currentUser && !user) {
    return (
      <div className="max-w-md mx-auto my-12 px-4 text-center">
        <Card>
          <h2 className="font-serif text-lg font-bold text-foreground">{tr('Taking you into the app…', 'आपको ऐप में ले जा रहे हैं…')}</h2>
        </Card>
      </div>
    );
  }

  if (authLoading || googleRedirectPending) {
    return (
      <div className="max-w-md mx-auto my-12 px-4 text-center">
        <Card>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-lg font-bold text-foreground">
            {googleRedirectPending || googleLoading
              ? tr('Opening Google…', 'Google खुल रहा है…')
              : tr('Checking your session…', 'आपका सेशन जांचा जा रहा है…')}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {googleRedirectPending || googleLoading
              ? tr(
                  'Pick your Google account. We will create your inviteo profile and take you into the app.',
                  'अपना Google अकाउंट चुनें। हम आपकी inviteo प्रोफ़ाइल बना देंगे और आपको ऐप में ले जाएंगे।',
                )
              : tr('Please wait.', 'कृपया प्रतीक्षा करें।')}
          </p>
        </Card>
      </div>
    );
  }

  if (user) {
    const googleProvider = user.providerData.find((p) => p.providerId === 'google.com');
    const googleEmail = googleProvider?.email || user.email || profile?.email || null;
    const googleName =
      googleProvider?.displayName || user.displayName || profile?.displayName || tr('Your account', 'आपका अकाउंट');
    const photo = googleProvider?.photoURL || user.photoURL || profile?.photoURL || null;
    const profileReady = Boolean(profile?.displayName || googleName);

    return (
      <div className="max-w-md mx-auto my-12 px-4 text-center">
        <Card>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">{tr('Welcome', 'स्वागत है')}</p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-foreground">{tr('You\'re signed in', 'आप साइन इन हो गए हैं')}</h2>
          <p className="mt-2 text-sm text-muted">
            {profileReady
              ? tr(
                  'Your account and profile are ready. Enter the app to create and manage events.',
                  'आपका अकाउंट और प्रोफ़ाइल तैयार हैं। कार्यक्रम बनाने और संभालने के लिए ऐप में आएं।',
                )
              : tr('Finishing your inviteo profile…', 'आपकी inviteo प्रोफ़ाइल तैयार हो रही है…')}
          </p>

          <div className="mt-6 rounded-2xl border border-border bg-black/5 p-4 text-left dark:bg-white/5">
            <div className="flex items-center gap-3">
              {photo ? (
                <img
                  src={photo}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success/20 text-success">
                  <UserCheck className="h-7 w-7" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">{googleName}</p>
                {googleEmail && (
                  <p className="mt-0.5 truncate text-xs text-muted" data-testid="google-verified-email">
                    {googleEmail}
                  </p>
                )}
                {isGoogleSignedIn && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {tr('Google account verified', 'Google अकाउंट सत्यापित')}
                  </p>
                )}
              </div>
            </div>
            <dl className="mt-4 grid gap-2 border-t border-border pt-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{tr('Profile name', 'प्रोफ़ाइल नाम')}</dt>
                <dd className="font-medium text-foreground text-right">{profile?.displayName || googleName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{tr('Email', 'ईमेल')}</dt>
                <dd className="font-medium text-foreground text-right break-all">{googleEmail || '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{tr('Sign-in method', 'साइन-इन का तरीका')}</dt>
                <dd className="font-medium text-foreground">{isGoogleSignedIn ? 'Google' : tr('Account', 'अकाउंट')}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{tr('Next', 'आगे')}</dt>
                <dd className="font-medium text-foreground text-right">{resolveReturnTo()}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Button variant="primary" className="min-h-[48px] w-full" onClick={goToApp}>
              {tr('Enter inviteo', 'inviteo में आएं')}
            </Button>
            <p className="text-[11px] text-muted">{tr('Taking you into the app…', 'आपको ऐप में ले जा रहे हैं…')}</p>
          </div>
        </Card>
      </div>
    );
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 8) {
      setError(tr('Please enter a valid phone number with country code', 'कृपया देश कोड के साथ सही फ़ोन नंबर दर्ज करें'));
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
      if (!data.success) throw new Error(data.error || tr('Could not send OTP', 'OTP नहीं भेजा जा सका'));
      setOtpHint(typeof data.message === 'string' ? data.message : null);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || tr('Could not send OTP', 'OTP नहीं भेजा जा सका'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setError(tr('Please enter the verification code', 'कृपया सत्यापन कोड दर्ज करें'));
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
      if (!data.success) throw new Error(data.error || tr('Incorrect OTP', 'OTP गलत है'));
      if (typeof data.customToken === 'string' && data.customToken) {
        await signInWithVerifiedPhone(data.customToken);
      } else {
        await signInWithPhone(phone);
      }
      router.push(resolveReturnTo());
    } catch (err: any) {
      setError(err.message || tr('Verification failed', 'सत्यापन नहीं हो सका'));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(tr('Please enter your email and password', 'कृपया अपना ईमेल और पासवर्ड दर्ज करें'));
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
      // Welcome card + countdown will enter the app (same as Google).
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError(tr('An account with this email already exists — sign in instead.', 'इस ईमेल से अकाउंट पहले से मौजूद है — साइन इन करें।'));
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError(tr('Incorrect email or password.', 'ईमेल या पासवर्ड गलत है।'));
      } else if (code === 'auth/weak-password') {
        setError(tr('Password should be at least 6 characters.', 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'));
      } else if (code === 'auth/invalid-email') {
        setError(tr('Please enter a valid email address.', 'कृपया सही ईमेल पता दर्ज करें।'));
      } else if (code === 'auth/too-many-requests') {
        setError(tr('Too many attempts — please wait a moment and try again.', 'बहुत ज़्यादा कोशिशें हो गईं — कुछ देर रुककर दोबारा कोशिश करें।'));
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          tr(
            'Email/Password sign-in is not enabled in Firebase Console yet. Open Firebase Console → Authentication → Sign-in method → enable Email/Password (and Google).',
            'Firebase Console में ईमेल/पासवर्ड साइन-इन अभी चालू नहीं है। Firebase Console → Authentication → Sign-in method खोलकर Email/Password (और Google) चालू करें।',
          ),
        );
      } else {
        setError(err?.message || tr('Authentication failed', 'ऑथेंटिकेशन नहीं हो सका'));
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
            {googleLoading ? tr('Opening Google…', 'Google खुल रहा है…') : dict.auth.googleSignIn}
          </Button>
          <p className="text-[11px] text-muted">
            {tr(
              'Tap once — Google verifies you, we create your profile, then you enter the app.',
              'बस एक बार टैप करें — Google आपको वेरिफ़ाई करता है, हम आपकी प्रोफ़ाइल बनाते हैं, और आप ऐप में पहुंच जाते हैं।',
            )}
          </p>
          <p className="text-[11px] text-muted leading-relaxed">
            {tr(
              'Sign-in asks only for your Google name and email. On the published site, open',
              'साइन-इन में सिर्फ़ आपका Google नाम और ईमेल मांगा जाता है। पब्लिश की गई साइट पर यह खोलें:',
            )}{' '}
            <a
              href="https://www.inviteo.me/login"
              className="text-primary underline-offset-2 hover:underline"
            >
              www.inviteo.me/login
            </a>
            .{' '}
            <Link href="/legal/privacy" className="text-primary underline-offset-2 hover:underline">
              {tr('Privacy', 'गोपनीयता')}
            </Link>
            {' · '}
            <Link href="/legal/terms" className="text-primary underline-offset-2 hover:underline">
              {tr('Terms', 'शर्तें')}
            </Link>
            .
          </p>
        </div>

        {process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' && (
          <div className="mt-6 flex flex-col gap-2 p-3 bg-black/5 dark:bg-white/5 rounded-xl border border-border">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              {tr('Local Emulator Instant Login', 'लोकल एमुलेटर इंस्टेंट लॉगिन')}
            </span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  await signInAsDemoUser(true);
                  router.push(resolveReturnTo());
                }}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {tr('Host Demo', 'होस्ट डेमो')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  await signInAsDemoUser(false);
                  router.push(resolveReturnTo());
                }}
              >
                {tr('Guest Demo', 'गेस्ट डेमो')}
              </Button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="mt-6 text-xs font-semibold text-primary hover:underline"
          onClick={() => setShowMore((v) => !v)}
        >
          {showMore ? tr('Hide email & phone options', 'ईमेल और फ़ोन विकल्प छिपाएं') : tr('More ways to sign in', 'साइन इन के और तरीके')}
        </button>

        {showMore && (
          <>
            <div className="my-5 relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <span className="relative px-3 text-xs uppercase bg-surface text-muted">{tr('email or phone', 'ईमेल या फ़ोन')}</span>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3 text-left">
              <div className="text-center">
                <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  {authMode === 'signin' ? tr('Sign in with email', 'ईमेल से साइन इन करें') : tr('Create your account', 'अपना अकाउंट बनाएं')}
                </span>
              </div>
              <Input
                label={tr('Email', 'ईमेल')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label={tr('Password', 'पासवर्ड')}
                type="password"
                autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                placeholder={tr('At least 6 characters', 'कम से कम 6 अक्षर')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button variant="secondary" className="w-full" type="submit" isLoading={emailLoading}>
                <Mail className="w-3.5 h-3.5" />
                {authMode === 'signin' ? tr('Sign in with email', 'ईमेल से साइन इन करें') : tr('Create account', 'अकाउंट बनाएं')}
              </Button>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="w-full text-xs text-primary hover:underline text-center"
              >
                {authMode === 'signin'
                  ? tr("Don't have an account? Create one", 'अकाउंट नहीं है? नया बनाएं')
                  : tr('Already have an account? Sign in', 'पहले से अकाउंट है? साइन इन करें')}
              </button>
            </form>

            <div className="mt-6 space-y-3">
              {error && (
                <p role="alert" className="p-3 rounded-xl bg-declined/10 text-declined text-xs border border-declined/20 text-left">
                  {error}
                </p>
              )}
              {step === 'phone' ? (
                <form onSubmit={handleSendOtp} className="space-y-3 text-left">
                  <Input
                    label={tr('Phone Number', 'फ़ोन नंबर')}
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
                  {otpHint && (
                    <p role="status" className="text-xs text-foreground text-left">
                      {otpHint}
                    </p>
                  )}
                  <Input
                    label={tr('SMS Verification Code', 'SMS सत्यापन कोड')}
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
                    {tr('Change phone number', 'फ़ोन नंबर बदलें')}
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
  const { tr } = useAppTheme();
  return (
    <Suspense fallback={<div className="max-w-md mx-auto my-12 text-center text-sm text-muted">{tr('Loading sign-in…', 'साइन-इन लोड हो रहा है…')}</div>}>
      <LoginInner />
    </Suspense>
  );
}
