# Make inviteo trusted on Google sign-in

Google shows **“Google hasn’t verified this app”** and your personal email because the OAuth consent screen is still in **Testing** and branded as the raw GCP project id.

## Hide your personal email + show “inviteo”

1. Open [OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent?project=inviteo-2411)
2. Set **App name** to `inviteo` (not `project-284008052369`)
3. Set **User support email** / **Developer contact** to a support address you are OK showing (or a Google Group)
4. Add app logo / homepage: `https://www.inviteo.me`
5. Under **Test users**, add every Google account that will sign in during Testing
6. Save

While status is **Testing**, only test users can complete Google sign-in. They still may see Advanced → Continue once per Google account for sensitive scopes (Drive + Calendar).

## One-time consent (app side)

inviteo requests Drive and Calendar together, saves the token on this device, and asks Google silently before opening another window. Generate Drive, Generate Meet, and Add to Google Calendar reuse that connection. Signing out of inviteo clears it.

## Full public trust

For the red warning to disappear for all users, submit the OAuth app for [Google verification](https://support.google.com/cloud/answer/9110914) (sensitive scopes: `drive.file`, `calendar.events`). That is a Google review process outside the inviteo repo.
