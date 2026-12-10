import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
const OUT = path.join(process.cwd(), 'scripts', 'shots', 'after');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 } });
await ctx.addInitScript((s) => {
  localStorage.clear();
  localStorage.setItem('inviteo-demo-session', JSON.stringify(s));
}, { uid: 'demo-host-1', name: 'Aarav', email: 'aarav@example.com', phone: null });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3001/app/events/new', { waitUntil: 'load', timeout: 90000 });
await page.waitForTimeout(5000);
const quick = page.locator('button', { hasText: 'Quick invite' }).first();
if (await quick.count()) { await quick.click(); await page.waitForTimeout(900); }
await page.locator('input').first().fill('Rooftop Game Night').catch(() => {});
const onlineBtn = page.locator('button[aria-pressed="false"]', { hasText: 'Online' }).first();
if (await onlineBtn.count()) { await onlineBtn.click(); await page.waitForTimeout(700); }
const meetBtn = page.locator('button', { hasText: 'Generate Google Meet' }).first();
if (await meetBtn.count()) {
  await meetBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'meet-generate-button.png') });
  console.log('shot: meet-generate-button.png');
}
const fullSwitch = page.locator('button', { hasText: 'Switch to Full setup' }).first();
if (await fullSwitch.count()) { await fullSwitch.click(); await page.waitForTimeout(1200); }
const decorTab = page.locator('#decor-tab').first();
if (await decorTab.count()) { await decorTab.click(); await page.waitForTimeout(900); }
const driveBtn = page.locator('button', { hasText: 'Generate upload link' }).first();
if (await driveBtn.count()) {
  await driveBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'drive-generate-button.png') });
  console.log('shot: drive-generate-button.png');
}
await browser.close();
