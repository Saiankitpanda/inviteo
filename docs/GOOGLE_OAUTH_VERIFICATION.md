# Google Sign-In — Remove “Unverified / Unsafe” and Sign Up Cleanly

When users tap **Continue with Google**, Google shows **your Cloud project’s OAuth consent screen**.  
If that screen is still in **Testing** or unverified, Google shows **“This app isn’t verified”** and may say **unsafe**, and list your personal Gmail as the developer.

inviteo only uses the public Firebase web config in the browser. It does **not** leak service-account keys.  
Do **not** paste private keys or service-account JSON into chat or git.

**Production host:** `https://www.inviteo.me`  
**Firebase / Cloud project:** `inviteo-2411`  
**Privacy:** `https://www.inviteo.me/legal/privacy`  
**Terms:** `https://www.inviteo.me/legal/terms`

---

## Make Google treat inviteo as safe to continue (owner steps)

These steps are done in **Google Cloud / Firebase Console** (code cannot publish OAuth for you).

### A — Enable Google sign-in in Firebase

1. [Firebase Console](https://console.firebase.google.com/project/inviteo-2411/authentication/providers) → Authentication → Sign-in method  
2. **Google** → Enable → set a project support email → Save  

### B — Brand the OAuth consent screen as inviteo

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials/consent?project=inviteo-2411) → **OAuth consent screen** (or Google Auth platform → Branding)  
2. Set:
   - **App name:** `inviteo`  
   - **User support email:** brand inbox if you have one (else your Google account)  
   - **App logo:** inviteo icon  
   - **Application home page:** `https://www.inviteo.me`  
   - **Privacy policy:** `https://www.inviteo.me/legal/privacy`  
   - **Terms of service:** `https://www.inviteo.me/legal/terms`  
   - **Developer contact:** same support email  
3. **Scopes:** only `openid`, `email`, `profile` (non-sensitive). Remove anything else.  
4. Save.

### C — Publish to Production (this is what clears “unsafe” for normal signup)

While status is **Testing**:

- Only listed test users can sign in  
- Everyone else hits blocked / scary “unverified” flows  

Do this:

1. OAuth consent screen → **Publishing status** → **Publish app** → confirm **In production**  
2. With only email/profile/openid, Production usually lets any Google account sign up without the worst “unsafe” interstitial  
3. If Google still shows a verification tip, use **Verification Center** / Prepare for verification (Step E). You can stay in Production while that review runs for non-sensitive scopes.

### D — Authorized domains (so click → Google → return works)

Firebase → Authentication → Settings → **Authorized domains** — must include:

- `localhost`  
- `inviteo.me`
- `www.inviteo.me`
- `inviteo-gules.vercel.app` (legacy)

Google Cloud → **Credentials** → Web client
(`284008052369-nft03ip5do41nln00g3nnbfe8bpevsqn`):

- Authorized JavaScript origins (required for popup sign-in):  
  - `https://www.inviteo.me`  
  - `https://inviteo.me`  
  - `https://inviteo-gules.vercel.app`  
  - `https://inviteo-2411.firebaseapp.com`  
  - `http://localhost`  
  - `http://localhost:3000`  
- Authorized redirect URIs (required):  
  - `https://inviteo-2411.firebaseapp.com/__/auth/handler`  
  - `https://www.inviteo.me/__/auth/handler`  
  - `https://inviteo.me/__/auth/handler`  
  - `https://inviteo-gules.vercel.app/__/auth/handler` (needed for same-origin / mobile redirect)

inviteo prefers **Google popup** on desktop so the session stays on `www.inviteo.me`, then shows Welcome → account/profile → Enter inviteo (`/app`).

If Google shows **Error 400: redirect_uri_mismatch**, add the missing redirect URI above and Save.

### E — Optional full Google verification badge

If Google still says “Google hasn’t verified this app”:

1. OAuth consent screen → Verification / Prepare for verification  
2. Submit homepage, privacy, terms, and a short demo of Google sign-in on inviteo  
3. Justification: “Sign in to create and manage private event invitations”  
4. Keep scopes non-sensitive only  

Help: [OAuth App Verification](https://support.google.com/cloud/answer/13464321)

### F — Optional custom auth domain

So Google says “continue to inviteo…” instead of `inviteo-2411.firebaseapp.com`:

1. Configure a custom auth domain in Firebase  
2. Set Vercel `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=auth.yourdomain.com`  
3. Update OAuth redirect URIs  

---

## What the inviteo app already does

- Google is the primary sign-in CTA  
- Popup on most browsers; redirect on iOS / in-app browsers  
- Only default non-sensitive Google scopes (no extra scopes that force restricted verification)  
- After success: **Signed in with Google / Google account verified for inviteo**  
- Privacy + Terms linked on the login screen for OAuth branding  

---

## Quick checklist

- [ ] Firebase Google provider **Enabled**  
- [ ] Consent screen app name = **inviteo**  
- [ ] Privacy + Terms URLs live on HTTPS (above)  
- [ ] Publishing status = **In production**  
- [ ] Only openid / email / profile scopes  
- [ ] `www.inviteo.me` and `inviteo.me` in Authorized domains  
- [ ] `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false` on Vercel
- [ ] `NEXT_PUBLIC_APP_ORIGIN=https://www.inviteo.me` on Vercel  
- [ ] (If still warned) Submit Google verification  

After **Publish → Production** + branding, new users should get a normal Google account picker for **inviteo** and can proceed without your personal credential being the focus of an “unsafe” screen.
