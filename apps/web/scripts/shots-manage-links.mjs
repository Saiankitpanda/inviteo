/**
 * Dev-only screenshots of the auto Meet + auto Drive sections on the
 * event manage page (/app/events/[id]).
 * Requires: next dev running on port 3002 with NEXT_PUBLIC_DEVELOPER_ACCESS.
 * Creates ONE online demo event via the API, then screenshots:
 *   1. Overview → Meeting link card (Generate Google Meet link)
 *   2. Event Space → Photos → Auto-create Drive folder
 */
import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';

const BASE = 'http://127.0.0.1:3002';
const OUT = path.join(process.cwd(), 'scripts', 'shots', 'after');
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 } });
await ctx.addInitScript((s) => {
  localStorage.clear();
  localStorage.setItem('inviteo-demo-session', JSON.stringify(s));
}, { uid: 'demo-host-1', name: 'Aarav', email: 'aarav@example.com', phone: null });

const start = new Date(Date.now() + 3 * 24 * 3600 * 1000);
const startAt = new Date(start.getTime() - start.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 16);

const request = ctx.request;
const res = await request.post(`${BASE}/api/events`, {
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer demo-token',
    'x-inviteo-demo-uid': 'demo-host-1',
  },
  data: {
    event: {
      title: 'Rooftop Game Night',
      description: 'Online game night with friends. Bring your favourite playlist!',
      category: 'Gathering',
      templateId: 'plain',
      coverPath: '',
      themeConfig: {
        themeId: 'plain',
        fontId: 'editorial',
        effectId: 'none',
        accentColor: '',
        coverStyle: 'gradient',
      },
      startAt: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString(),
      timeZone: 'Asia/Kolkata',
      location: {
        name: 'Google Meet Room',
        address: '',
        isOnline: true,
        onlineUrl: '',
        hideUntilRsvp: false,
      },
      musicUrl: '',
      performers: [],
      costPerPerson: 0,
      paymentHandle: '',
      rsvpSettings: {
        allowPlusOnes: false,
        maxPlusOnesPerGuest: 0,
        capacity: null,
        requireApproval: false,
      },
      questionnaires: [],
      emojiDecorations: [],
      stickerId: '',
      accentColor: '',
      driveAlbumUrl: '',
      showPlaylist: false,
      showPhotos: true,
      mapsUrlOverride: '',
      venuePhone: '',
      venueWebsite: '',
      dressCode: '',
      foodInfo: '',
      parkingInfo: '',
      accommodationInfo: '',
      guestEditableFields: { music: false, food: false, photos: false },
    },
    ownerId: 'demo-host-1',
    publish: true,
  },
});
const data = await res.json().catch(() => ({}));
if (!res.ok() || !data.success || !data.event?.id) {
  console.error('Event create failed:', res.status(), JSON.stringify(data).slice(0, 400));
  await browser.close();
  process.exit(1);
}
const eventId = data.event.id;
console.log('created event:', eventId, 'status:', data.event.status);

const page = await ctx.newPage();
await page.goto(`${BASE}/app/events/${eventId}`, { waitUntil: 'load', timeout: 90000 });
await page.waitForTimeout(10000);

// 1. Overview — Meeting link card
const meetCard = page.locator('h3', { hasText: 'Meeting link' }).first();
if (await meetCard.count()) {
  await meetCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'manage-meeting-link.png') });
  console.log('shot: manage-meeting-link.png');
} else {
  console.log('MISSING: Meeting link card');
}

// 2. Event Space → Photos → Auto-create Drive folder
const spaceTab = page.locator('button', { hasText: 'Event Space' }).first();
if (await spaceTab.count()) {
  await spaceTab.click();
  await page.waitForTimeout(2000);
}
const photosBtn = page.locator('button', { hasText: 'Photos' }).first();
if (await photosBtn.count()) {
  await photosBtn.click();
  await page.waitForTimeout(2500);
}
const driveCard = page.locator('h2', { hasText: 'Google Drive Shared Album' }).first();
if (await driveCard.count()) {
  await driveCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'manage-drive-auto-create.png') });
  console.log('shot: manage-drive-auto-create.png');
} else {
  console.log('MISSING: Google Drive Shared Album card');
}

await browser.close();
