# Custom Domain Setup: www.inviteo.me

**Production URL:** https://www.inviteo.me  
**Firebase Project:** inviteo-2411

---

## Step 1: Configure Domain in Vercel

### Add Custom Domain to Vercel Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your **inviteo** project
3. Go to **Settings** → **Domains**
4. Click **Add Domain**
5. Enter: `www.inviteo.me` and `inviteo.me`
6. Follow Vercel's DNS configuration instructions

### DNS Configuration

Add these records to your domain registrar (where you bought inviteo.me):

**For www.inviteo.me:**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
TTL: Auto or 3600
```

**For inviteo.me (apex/root domain):**
```
Type: A
Name: @ (or leave blank)
Value: 76.76.21.21
TTL: Auto or 3600
```

**Alternative (if A record doesn't work):**
```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
TTL: Auto or 3600
```

### Verify Domain

- Vercel will automatically issue SSL certificate (via Let's Encrypt)
- Wait 24-48 hours for DNS propagation (usually faster, 5-30 minutes)
- Check status in Vercel Dashboard → Domains

---

## Step 2: Update Firebase Authentication

### Add Authorized Domains

1. Go to [Firebase Console](https://console.firebase.google.com/project/inviteo-2411/authentication/settings)
2. Navigate to **Authentication** → **Settings** → **Authorized domains**
3. Click **Add domain**
4. Add these domains:
   - `inviteo.me`
   - `www.inviteo.me`
   - Keep existing: `localhost`, `inviteo-2411.firebaseapp.com`

---

## Step 3: Update Google OAuth Configuration

### Update OAuth Consent Screen

1. Go to [Google Cloud Console - OAuth Consent Screen](https://console.cloud.google.com/apis/credentials/consent?project=inviteo-2411)
2. Click **Edit App**
3. Update these fields:
   - **Application home page:** `https://www.inviteo.me`
   - **Privacy policy:** `https://www.inviteo.me/legal/privacy`
   - **Terms of service:** `https://www.inviteo.me/legal/terms`
4. Save changes

### Update Authorized Domains for OAuth

Same screen, scroll to **Authorized domains** section:
1. Click **Add Domain**
2. Add: `inviteo.me`
3. Save

### Update OAuth Web Client Credentials

1. Go to [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials?project=inviteo-2411)
2. Find your Web client (ID: `284008052369-nft03ip5do41nln00g3nnbfe8bpevsqn`)
3. Click to edit
4. Update **Authorized JavaScript origins:**
   - Add: `https://www.inviteo.me`
   - Add: `https://inviteo.me`
   - Keep: `https://inviteo-2411.firebaseapp.com`
   - Keep: `http://localhost:3000` (for local dev)

5. Update **Authorized redirect URIs:**
   - Add: `https://www.inviteo.me/__/auth/handler`
   - Add: `https://inviteo.me/__/auth/handler`
   - Keep: `https://inviteo-2411.firebaseapp.com/__/auth/handler`

6. Click **Save**

---

## Step 4: Update Vercel Environment Variables

Go to Vercel Dashboard → Your Project → Settings → Environment Variables

### Update or Add These Variables:

```bash
# Production URL
NEXT_PUBLIC_APP_ORIGIN=https://www.inviteo.me

# Firebase Config (keep existing values, just verify)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=inviteo-2411.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=inviteo-2411
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false

# Your Firebase API credentials
NEXT_PUBLIC_FIREBASE_API_KEY=[your-key]
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=[your-bucket]
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=[your-id]
NEXT_PUBLIC_FIREBASE_APP_ID=[your-app-id]

# Server-side Firebase Admin
FIREBASE_PROJECT_ID=inviteo-2411
FIREBASE_CLIENT_EMAIL=[your-service-account-email]
FIREBASE_PRIVATE_KEY=[your-private-key]
```

**Important:** Set all variables for **Production** environment.

---

## Step 5: Redeploy

After making all configuration changes:

1. In Vercel Dashboard → Deployments
2. Find your latest deployment
3. Click **...** menu → **Redeploy**
4. Select **Use existing Build Cache** (faster)
5. Click **Redeploy**

Or push a new commit to trigger auto-deployment.

---

## Step 6: Test Your Custom Domain

### Test Authentication Flow

1. Visit **https://www.inviteo.me**
2. Click **Sign In** or **Continue with Google**
3. Verify Google OAuth consent screen shows "inviteo" (not your personal email)
4. Complete sign-in
5. Verify redirect back to www.inviteo.me works

### Test Core Features

1. ✓ Dashboard loads
2. ✓ Create new event
3. ✓ Publish event
4. ✓ Open Collaborative Event Space
5. ✓ All activities accessible

### Common Issues & Fixes

**Issue: "redirect_uri_mismatch" error**
- Solution: Add `https://www.inviteo.me/__/auth/handler` to OAuth redirect URIs

**Issue: "Unauthorized domain" error**
- Solution: Add `www.inviteo.me` to Firebase Authorized domains

**Issue: DNS not resolving**
- Solution: Wait up to 48 hours, or check DNS records with `nslookup www.inviteo.me`

**Issue: SSL certificate not issued**
- Solution: Vercel issues automatically; wait 5-10 minutes after DNS propagates

---

## Step 7: Update Documentation (Optional)

Update these files to reference the new domain:

- `docs/GOOGLE_OAUTH_VERIFICATION.md`
- `README.md`
- Any other docs referencing the old Vercel URL

---

## Verification Checklist

- [ ] Custom domain added in Vercel
- [ ] DNS records configured (CNAME for www, A for apex)
- [ ] SSL certificate issued (green padlock in browser)
- [ ] Firebase authorized domains updated
- [ ] Google OAuth consent screen updated
- [ ] OAuth redirect URIs updated
- [ ] Vercel environment variables set
- [ ] Redeployed on Vercel
- [ ] Tested Google sign-in on custom domain
- [ ] All features working on www.inviteo.me

---

## Quick Reference

| Item | Value |
|------|-------|
| **Production URL** | https://www.inviteo.me |
| **Vercel Project** | inviteo |
| **Firebase Project** | inviteo-2411 |
| **Auth Domain** | inviteo-2411.firebaseapp.com |
| **OAuth Web Client** | 284008052369-... |
| **DNS Provider** | [Your domain registrar] |

---

**Last Updated:** November 28, 2026  
**Status:** Ready for custom domain configuration
