/**
 * Safari, Firefox, and iOS browsers block the Firebase popup that talks to
 * inviteo-2411.firebaseapp.com, and a full-page redirect through that host
 * drops the new session. Those browsers sign in with Google Identity Services
 * on www.inviteo.me instead. In-app browsers cannot open that window.
 */
export function browserShouldUseGoogleIdentityPopup(userAgent: string): boolean {
  const ua = userAgent || '';
  if (/FBAN|FBAV|Instagram|Line\/|Android.+wv\)/i.test(ua)) return false;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  if (/Firefox\//i.test(ua)) return true;
  return /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(ua);
}
