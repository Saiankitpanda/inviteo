# Inviteo 2.0 — Security & Privacy Architecture

---

## 1. Authentication & Authorization Controls (Implemented)

- **Firebase ID Token Verification (`apps/web/lib/server/auth.ts`)**:
  - `verifyCaller(req)` extracts `Authorization: Bearer <token>` and verifies it with `adminAuth.verifyIdToken(token)`.
  - Fails closed (`401 UNAUTHENTICATED`) in production if the token is missing, invalid, or `'demo-token'`.
  - Demo mode (`isDemoModeEnabled()`) is permitted **only** when `FIREBASE_USE_EMULATOR === 'true'` or `NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true'`.
- **Server-Side Role Enforcement (`requireEventRole`)**:
  - Every host API route checks `owner` or `co-host` role independently of Firestore security rules.
  - Co-host matching supports UID, normalized phone number (last 10 digits), and lowercase email, automatically linking the caller's `uid` on first authenticated access.
- **Deny-by-Default Firestore Rules (`firebase/firestore.rules`)**:
  - Client writes to events, members, announcements, and links require `isEventMember(eventId)` or `isEventOwner(eventId)`.
  - Admin SDK runs exclusively on the server and is never imported in client bundles.

---

## 2. Invitation Privacy & HTTP Headers (`apps/web/next.config.mjs`)

- **Opaque Tokens**: Invitation URLs use 128-bit random hex tokens (`crypto.randomBytes(16).toString('hex')`).
- **Search Engine Exclusion**: `/i/:path*` routes return `X-Robots-Tag: noindex, nofollow` and `Referrer-Policy: no-referrer` to prevent private invite links from leaking via search engines or third-party `Referer` headers.
- **Global Security Headers**: `X-Content-Type-Options: nosniff` and `X-Frame-Options: SAMEORIGIN` applied on all routes.
- **Hidden Venue Policy**: When `location.hideUntilRsvp` is true, `venueAddress` and `onlineUrl` are stripped from the public projection until RSVP confirmation.

---

## 3. Inviteo 2.0 Security Enhancements (Phases 3–8)

1. **Event Password Protection**: Passwords hashed server-side using salted `crypto.scryptSync` (never stored in plaintext) and verified via constant-time `crypto.timingSafeEqual`.
2. **Rate Limiting**: Enforce per-IP and per-UID rate limits on token lookup, RSVP submissions, OTP endpoints, password unlock attempts, and AI generation endpoints.
3. **Upload Validation**: Enforce magic-byte / MIME raster whitelist (`image/jpeg`, `image/png`, `image/webp`), max size limits, and EXIF metadata stripping.
4. **Social Room & Crush Privacy**:
   - Event rooms require authenticated guest/host membership and support user blocking & abuse reporting.
   - Crush & Roses is strictly 18+ opt-in, mutual-only; unmatched sender identities are never revealed to targets or event hosts.
5. **No Hardcoded Credentials**: All secrets reside in `.env.local` (gitignored) or hosting platform environment variables.
