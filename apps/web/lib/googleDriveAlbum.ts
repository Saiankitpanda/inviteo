/**
 * Creates a shared Google Drive folder the host owns and guests can upload into.
 */

import type { User } from 'firebase/auth';
import {
  DRIVE_SCOPE,
  accessTokenFromCredential,
  buildInviteoGoogleProvider,
  cacheGoogleAccessToken,
  clearCachedGoogleAccessToken,
  consumeGoogleRedirectResult,
  getGoogleAccessToken,
  signInWithGooglePopupOrRedirect,
} from '@/lib/googleOAuth';

export { DRIVE_SCOPE, accessTokenFromCredential, consumeGoogleRedirectResult, signInWithGooglePopupOrRedirect };
export { buildInviteoGoogleProvider as buildGoogleAuthProviderForDrive };

const DRIVE_API = 'https://www.googleapis.com/drive/v3';

export function buildDriveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}?usp=sharing`;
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
    if (res.status === 401) clearCachedGoogleAccessToken();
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

/**
 * Creates "{eventTitle} — Photos" in the host's Drive, shares it so anyone
 * with the link can upload, and returns the share URL.
 */
export async function createSharedPhotoAlbumFolder(
  eventTitle: string,
  user: User | null
): Promise<{ folderId: string; url: string }> {
  const accessToken = await getGoogleAccessToken(user);
  cacheGoogleAccessToken(accessToken);
  const safeTitle = (eventTitle || 'Event').trim().slice(0, 80) || 'Event';
  return createSharedPhotoAlbumFolderWithToken(accessToken, `${safeTitle} — Photos`);
}
