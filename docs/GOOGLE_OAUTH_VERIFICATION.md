# Google Sign-In — Hide Personal Credentials & Remove “Unsafe” Warning

When users tap **Continue with Google**, Google shows **your** OAuth consent screen (app name, logo, and developer email). If the project is still in **Testing** or unverified, Google also shows **“This app isn’t verified” / “unsafe”** and often lists **your personal Gmail** as the developer.

inviteo’s client code only uses the normal public Firebase web config (`apiKey`, `authDomain`, …). It does **not** send your service-account or private keys to browsers. What people see is Google’s screen for **your Cloud project**.

Do **not** paste private keys, client secrets, or service-account JSON into chat or git.

---

## Goal

1. Brand the Google screen as **inviteo** (not your name / random project id).
2. Publish the consent screen so new users can sign up without an “unsafe” interstitial.
3. Use a support email / privacy URLs that are not your personal identity.
4. (Optional) Use a custom auth domain so the URL is `auth.yourdomain.com`, not `something.firebaseapp.com`.

---

## Step 1 — Open the right project

1. Open [Google Cloud Console](https://console.cloud.google.com/) → select the **same** project as Firebase (inviteo production).
2. Also open [Firebase Console](https://console.firebase.google.com/) → Authentication → Sign-in method → **Google** → Enabled.

---

## Step 2 — Rebrand the OAuth consent screen (hides your personal look)

1. Cloud Console → **APIs & Services** → **OAuth consent screen** (or **Google Auth platform** → Branding).
2. Set:
   - **App name:** `inviteo`
   - **User support email:** a brand inbox you control (e.g. `support@yourdomain.com`), not a personal Gmail if you can avoid it
   - **App logo:** inviteo icon (120×120+)
   - **Application home page:** `https://your-production-domain`
   - **Privacy policy:** `https://your-production-domain/legal/privacy`
   - **Terms of service:** `https://your-production-domain/legal/terms`
   - **Developer contact:** brand email (shown on verification / trust screens)
3. **Scopes:** keep only the defaults Firebase Google sign-in needs (`openid`, `email`, `profile`). Extra sensitive scopes force a long Google verification review.
4. Save.

After this, users should see **inviteo**, not your personal name, on the consent UI.

---

## Step 3 — Leave “Testing” so strangers can sign up cleanly

While **Publishing status = Testing**:

- Only emails on the **Test users** list can sign in.
- Everyone else hits scary / blocked flows.
- Your developer identity is more visible.

Do this:

1. OAuth consent screen → **Publishing status** → **Publish app** → **In production**.
2. For basic Google sign-in scopes (`email` / `profile` / `openid`), publishing to production usually removes the worst “unsafe” friction for normal sign-up.
3. If Google still shows **“Google hasn’t verified this app”**, complete **Step 5** (verification). You can still use Production while verification is pending for non-sensitive scopes; follow the console’s current guidance.

---

## Step 4 — Authorized domains (Vercel / custom domain)

Firebase → Authentication → Settings → **Authorized domains** — add every host users use, for example:

- `localhost` (dev)
- `inviteo-gules.vercel.app` (current production host)
- your custom domain (e.g. `inviteo.app` / `www.inviteo.app`)
- preview pattern domains if you rely on them

Also in Google Cloud → **Credentials** → your **Web client** OAuth 2.0 client:

- Authorized JavaScript origins: `https://inviteo-gules.vercel.app`, production URL, `http://localhost:3000`
- Authorized redirect URIs: include the Firebase auth handler, typically  
  `https://<PROJECT_ID>.firebaseapp.com/__/auth/handler`  
  and, if you set a custom auth domain,  
  `https://auth.yourdomain.com/__/auth/handler`

---

## Step 5 — Google verification (when Google still says “not trusted”)

If the interstitial remains:

1. OAuth consent screen → **Verification Center** / **Prepare for verification**.
2. Submit with:
   - Privacy policy + terms (live HTTPS)
   - Home page
   - Demo video / screenshots of Google sign-in on inviteo (if asked)
   - Justification: “Sign in to create and manage private event invitations”
3. Use only non-sensitive scopes unless you truly need more.
4. Wait for Google’s review (can take days). Do not share client secrets in the submission form beyond what Google asks.

Official overview: [OAuth App Verification Help](https://support.google.com/cloud/answer/13464321).

---

## Step 6 — Optional: custom auth domain (hides `*.firebaseapp.com`)

Users notice the Firebase project URL. To brand the redirect host:

1. Own a domain (e.g. `inviteo.app`).
2. Firebase → Authentication → Settings → **Authorized domains** → add domain.
3. Follow Firebase docs for **custom auth domain** / Hosting rewrite to `__/auth/handler`.
4. Set Vercel env:

```bash
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=auth.yourdomain.com
```

5. Redeploy. Update OAuth client redirect URIs to match.

---

## Step 7 — Vercel env (no secrets in the browser beyond public Firebase web config)

In Vercel → Project → Settings → Environment Variables, set at least:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...          # prefer custom auth domain when ready
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false
NEXT_PUBLIC_APP_ORIGIN=https://your-production-domain
# Optional Search Console HTML tag content=
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=...
```

Server-only (never `NEXT_PUBLIC_`):

```bash
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY=...
```

Rotate any key that was committed or pasted into chat.

---

## What inviteo already does in code

- Google is the primary CTA on `/login`.
- Mobile uses `signInWithRedirect` (fewer popup / “blocked” issues).
- Sign-out asks for confirmation.
- Optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` for Search Console (site ownership), which is **separate** from OAuth app verification.

---

## Quick checklist

- [ ] Consent screen app name = **inviteo**
- [ ] Support / developer emails are brand addresses
- [ ] Privacy + Terms URLs live on HTTPS
- [ ] Publishing status = **In production**
- [ ] Only default Google sign-in scopes
- [ ] Vercel + Firebase authorized domains include your live host
- [ ] `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false` in production
- [ ] (Optional) Custom `authDomain`
- [ ] (If still warned) Submit Google OAuth verification

After publishing + branding, new users should sign up with a normal Google account picker branded as inviteo, without your personal credential being the focus of the screen.
