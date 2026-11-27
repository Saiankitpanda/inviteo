/**
 * Creates a shared Google Drive folder the host owns and guests can upload into.
 * Uses the user's Google OAuth access token (drive.file scope) from Firebase Auth.
 */

import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const DRIVE_API = 'https://www.googleapis.com/drive/v3';

export function buildDriveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}?usp=sharing`;
}

export function buildGoogleAuthProviderForDrive(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope(DRIVE_SCOPE);
  // Also request Calendar so Meet links can be generated without a second consent when possible
  provider.addScope('https://www.googleapis.com/auth/calendar.events');
  provider.addScope('email');
  provider.addScope('profile');
  provider.setCustomParameters({ prompt: 'select_account', include_granted_scopes: 'true' });
  return provider;
}

export function accessTokenFromCredential(result: UserCredential): string | null {
  return GoogleAuthProvider.credentialFromResult(result)?.accessToken || null;
}

const DRIVE_API_ENABLE_URL =
  'https://console.developers.google.com/apis/api/drive.googleapis.com/overview?project=284008052369';

export function formatGoogleApiError(raw: string, api: 'drive' | 'calendar' = 'drive'): string {
  const msg = String(raw || '');
  if (/has not been used|is disabled|ACCESS_TOKEN_SCOPE_insufficient|accessNotConfigured/i.test(msg)) {
    const url =
      api === 'calendar'
        ? 'https://console.developers.google.com/apis/api/calendar-json.googleapis.com/overview?project=284008052369'
        : DRIVE_API_ENABLE_URL;
    return `Enable the Google ${api === 'calendar' ? 'Calendar' : 'Drive'} API for project inviteo-2411, wait ~1 minute, then retry.\n\n${url}`;
  }
  return msg;
}

async function driveFetch(path: string, accessToken: string, init?: RequestInit) {
  const res = await fetch(`${DRIVE_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: { message?: string } })?.error?.message ||
      `Drive API error (${res.status})`;
    throw new Error(formatGoogleApiError(message, 'drive'));
  }
  return data;
}

/** Create a shared upload folder using an existing Google access token (no extra popup). */
export async function createSharedPhotoAlbumFolderWithToken(
  accessToken: string,
  folderName: string
): Promise<{ folderId: string; url: string }> {
  const safeTitle = (folderName || 'inviteo Photos').trim().slice(0, 80) || 'inviteo Photos';

  const folder = await driveFetch('/files?fields=id,name,webViewLink', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      name: safeTitle,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });

  const folderId = folder.id as string;
  if (!folderId) throw new Error('Drive did not return a folder id.');

  await driveFetch(`/files/${folderId}/permissions?fields=id`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      role: 'writer',
      type: 'anyone',
      allowFileDiscovery: false,
    }),
  });

  const url =
    (typeof folder.webViewLink === 'string' && folder.webViewLink) ||
    buildDriveFolderUrl(folderId);

  return { folderId, url };
}

async function getGoogleAccessTokenWithDriveScope(user: User | null): Promise<string> {
  const provider = buildGoogleAuthProviderForDrive();
  provider.setCustomParameters({ prompt: 'consent', include_granted_scopes: 'true' });

  const result = await signInWithPopup(auth, provider);
  const accessToken = accessTokenFromCredential(result);
  if (!accessToken) {
    throw new Error('Google did not return a Drive access token. Try again.');
  }
  // Keep lint happy if caller passes user for future reauth checks
  void user;
  return accessToken;
}

/**
 * Creates "{eventTitle} — Photos" in the host's Drive, shares it so anyone
 * with the link can upload, and returns the share URL.
 */
export async function createSharedPhotoAlbumFolder(
  eventTitle: string,
  user: User | null
): Promise<{ folderId: string; url: string }> {
  const accessToken = await getGoogleAccessTokenWithDriveScope(user);
  const safeTitle = (eventTitle || 'Event').trim().slice(0, 80) || 'Event';
  return createSharedPhotoAlbumFolderWithToken(accessToken, `${safeTitle} — Photos`);
}

export async function signInWithGooglePopupOrRedirect(): Promise<{
  result: UserCredential | null;
  redirected: boolean;
}> {
  const provider = buildGoogleAuthProviderForDrive();
  try {
    const result = await signInWithPopup(auth, provider);
    return { result, redirected: false };
  } catch (err: any) {
    const code = err?.code || '';
    // Popup blocked / closed → fall back to full-page redirect
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      await signInWithRedirect(auth, provider);
      return { result: null, redirected: true };
    }
    throw err;
  }
}

export async function consumeGoogleRedirectResult(): Promise<UserCredential | null> {
  try {
    return await getRedirectResult(auth);
  } catch {
    return null;
  }
}
