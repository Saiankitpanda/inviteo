/**
 * Creates a shared Google Drive folder the host owns and guests can upload into.
 * Uses the user's Google OAuth access token (drive.file scope) from Firebase Auth.
 */

import { GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const DRIVE_API = 'https://www.googleapis.com/drive/v3';

export function buildDriveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}?usp=sharing`;
}

async function getGoogleAccessTokenWithDriveScope(user: User | null): Promise<string> {
  const provider = new GoogleAuthProvider();
  provider.addScope(DRIVE_SCOPE);
  provider.setCustomParameters({ prompt: 'consent', include_granted_scopes: 'true' });

  // Always re-consent so we receive a fresh Google access token with drive.file.
  // Works for Google-signed-in hosts; email-only hosts get a Google link popup.
  if (user && user.providerData.some((p) => p.providerId === 'google.com')) {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google did not return a Drive access token. Try again.');
    }
    return credential.accessToken;
  }

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error('Google did not return a Drive access token. Try again.');
  }
  return credential.accessToken;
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
    throw new Error(message);
  }
  return data;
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

  const folder = await driveFetch('/files?fields=id,name,webViewLink', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      name: `${safeTitle} — Photos`,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });

  const folderId = folder.id as string;
  if (!folderId) throw new Error('Drive did not return a folder id.');

  // Anyone with the link can add photos (writer). Host remains owner.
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
