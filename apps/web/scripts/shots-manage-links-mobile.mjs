import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
const BASE = 'http://127.0.0.1:3002';
const OUT = path.join(process.cwd(), 'scripts', 'shots', 'after');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript((s) => {
  localStorage.clear();
  localStorage.setItem('inviteo-demo-session', JSON.stringify(s));
}, { uid: 'demo-host-1', name: 'Aarav', email: 'aarav@example.com', phone: null });
const page = await ctx.newPage();
await page.goto(`${BASE}/app/events/aEYrKtJx9K3QoQTEEmy3`, { waitUntil: 'load', timeout: 90000 });
await page.waitForTimeout(10000);
const meetCard = page.locator('h3', { hasText: 'Meeting link' }).first();
if (await meetCard.count()) {
  await meetCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'manage-meeting-link-390.png') });
  console.log('shot: manage-meeting-link-390.png');
}
const spaceTab = page.locator('button', { hasText: 'Event Space' }).first();
if (await spaceTab.count()) { await spaceTab.click(); await page.waitForTimeout(2000); }
const photosBtn = page.locator('button', { hasText: 'Photos' }).first();
if (await photosBtn.count()) { await photosBtn.click(); await page.waitForTimeout(2500); }
const driveCard = page.locator('h2', { hasText: 'Google Drive Shared Album' }).first();
if (await driveCard.count()) {
  await driveCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'manage-drive-auto-create-390.png') });
  console.log('shot: manage-drive-auto-create-390.png');
}
await browser.close();
