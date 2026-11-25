# API Costs & Ad Placement Plan (owner-requested research)

Checked against current (Nov 2026) provider pricing. Figures exclude GST/taxes and provider markups unless noted. **Nothing here is provisioned** — all integrations stay env-gated until you add credentials.

## 1. APIs the product needs, and what they cost

### A. Sending invites & reminders (WhatsApp / SMS / Email)

| API | Cost (India) | Free tier | Verdict |
|---|---|---|---|
| **WhatsApp Business API (Cloud API)** | Utility template ₹0.115 / msg (reminders, RSVP confirms); Marketing ₹0.8631 / msg; Service replies: first 1,000 free per number/month, then ₹0.115. Authentication (OTP) ₹0.115 / msg. + provider fee (typ. ₹0.10–0.15/msg) + 18% GST | Incoming messages free | **Recommended** for reminders. Reminder = utility template ≈ ₹0.25–0.30/msg all-in. |
| **Twilio SMS (India)** | ~₹0.45/msg (~$0.0053 + carrier) + DLT registration required | Trial credits only | Usable, but WhatsApp is cheaper and what Indian users expect |
| **MSG91 / Gupshup / Kaleyra OTP (India)** | ₹0.15–0.25 / OTP SMS + DLT | None | **Recommended for phone OTP** — ~20–30× cheaper than Firebase for India OTP |
| **Firebase Auth phone OTP** | $0.07/SMS to India (≈₹6/OTP) — retries and fraud bill per SMS sent | 10 SMS/day test numbers only; 50k MAU auth free tier; needs Blaze plan | Convenient (already in SDK) but expensive for India OTP at scale |
| **Email (any SMTP: SES, Resend, Postmark)** | ≈$0.10/1,000 (SES) | Generous free tiers | **Recommended** for email reminders — cheapest channel |

**Worked example (1,000 events/month, avg 50 guests, 1 reminder each):**
50,000 utility WhatsApp messages ≈ ₹5,750 Meta + ~₹5,000 provider ≈ **₹10,750/mo**; via email instead ≈ **₹15–50/mo**. Recommendation: email default, WhatsApp optional per guest consent.

### B. Location & venue autofill (already wired, key-gated)

| API | Cost | Free allowance |
|---|---|---|
| **Google Places API (New)** | Essentials $5/1k (address), Pro $17/1k (name/type), Enterprise $20/1k (phone/website/rating) | **10k Essentials, 5k Pro, 1k Enterprise requests per month free**; IDs-only unlimited. Old $200 credit ended Mar 2025 |
| **Maps Embed / search link** | Free (we use the free `google.com/maps/search?api=1` link — already shipped) | Unlimited |

Our autofill uses `findplacefromtext` with name/address/phone/website fields → Enterprise tier → **1,000 free lookups/month**, then $20/1k. For an early product that's effectively free. Budget alerts recommended (alerts ≠ caps).

### C. Photos & Drive album (already wired)

| API | Cost |
|---|---|
| **Google Drive API** (owner folder link we attach) | **Free** — no API quota cost; storage counts against the owner's Drive quota |
| **Firebase Storage** (in-app album, emulator now) | ~$0.026/GB/mo + egress $0.12/GB; free quota ~5GB |

### D. Expense splitting (you said "Splitwise, easy to use" — and "I will explain later")

| API | Cost | Notes |
|---|---|---|
| **Splitwise self-serve API** | **Free** (OAuth2 or personal API key) | ⚠️ Terms: **"not intended for commercial use / may not be used with any fee-based service"** — commercial integration needs a license from developers@splitwise.com. Rates are hobby-grade. |
| **Own cost-per-person + UPI collection** (what we already built) | Free — guest UPI ID is collected, host marks paid; no money moves through the app | Keeps us clear of payment regulation; UPI payment is made directly guest→host outside the app |

**Recommendation:** keep the in-app cost-per-person + UPI tracking (already shipped). Treat Splitwise as optional later — reach out to them for commercial terms only if you truly need it.

### E. Base platform (Firebase Blaze, when you add the real DB)

| Service | Cost |
|---|---|
| Firebase Auth (Google sign-in, email) | Free up to 50k MAU, then $0.0055/MAU |
| Firestore | Free ~1GB/50k reads/day, then per-op billing |
| Cloud Functions / Storage | Small usage tiers free |
| Hosting | Free tier → ~$5/mo+ |

Suggested monthly ceiling for the pilot is already in the master spec (₹5,000) — the plan above fits under it with email-first reminders.

## 2. Where ads go — placement plan (detail)

Per the master spec: **ads are deferred until after the pilot; no ads on private invitations or inside the guest RSVP flow.** This is the placement map for when you approve them.

### ✅ Safe (allowed later)
1. **Public marketing/landing pages** (`/`, template gallery): native content-ad slots between template rows + below the "How it works" section. Label: "Sponsored".
2. **Post-RSVP confirmation screen** (after the guest has responded): one non-blocking native card — *never* before or during the response.
3. **Host dashboard empty states & side rail** (`/app`): a single labeled slot on the desktop sidebar, hidden on mobile.
4. **Past-event screen** (after the event ends): banner; guests are no longer in the critical flow.
5. **Email reminders** (if ever): a small "Partner offers" footer link — consent-aware, opt-in only.

### ❌ Never (contract)
- The invitation page itself (`/i/[token]`), RSVP form, guest list, album, playlist — the emotional core + privacy-sensitive surfaces.
- Lock-screen notifications.
- Anything that collects guest personal data for targeting (no third-party trackers on invite pages — Referrer-Policy no-referrer, as spec'd).

### Mechanics
- **Network**: Google AdSense (approval needed; simplest for web) → later evaluate a consent-aware mediation if RPM warrants.
- **Consent**: Consent Management Platform (e.g., Google-certified CMP) for EEA/India DPDP compliance; ads only after consent where required.
- **Measurement**: viewability + RPM only — never tie ad events to event names or guest identities (analytics redaction rule from the master spec).
- **Pilot gate**: ads stay off until the pilot succeeds and you explicitly approve turning them on; the free product model is unchanged.

## 3. What you need to add when ready (env only, no code changes)

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=...      # activates full Google autofill
NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL=...  # pre-fills Drive album link
NEXT_PUBLIC_FIREBASE_* (production)      # real project keys
# Reminders (later): WHATSAPP_*, EMAIL provider keys, MSG91 key for OTP
```
