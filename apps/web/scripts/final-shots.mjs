/** Final "after" screenshot pass for owner review. */
import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'shots', 'after');
mkdirSync(OUT, { recursive: true });

const BASE = process.env.INVITE_BASE_URL || 'http://127.0.0.1:3001';
const DEMO_SESSION = { uid: 'demo-host-1', name: 'Aarav', email: 'aarav@example.com', phone: null };
const browser = await chromium.launch();

// Mobile 390
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
await mobile.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
const page = await mobile.newPage();

await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(10000); // let the chat + notification banner play
await page.screenshot({ path: path.join(OUT, '01-homepage-390-banner.png'), fullPage: true });

await page.locator('button[aria-label="Notifications"]').first().click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(OUT, '02-notifications-390.png') });
await page.keyboard.press('Escape');

for (const item of [
  { path: '/pricing', name: '03-pricing-390' },
  { path: '/help', name: '04-help-390' },
  { path: '/report', name: '05-report-390' },
  { path: '/support', name: '06-support-390' },
  { path: '/legal/privacy', name: '07-privacy-390' },
  { path: '/legal/terms', name: '08-terms-390' },
  { path: '/legal/cookies', name: '09-cookies-390' },
  { path: '/legal/guidelines', name: '10-guidelines-390' },
]) {
  await page.goto(`${BASE}${item.path}`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1100);
  await page.screenshot({ path: path.join(OUT, `${item.name}.png`), fullPage: true });
}
await mobile.close();

// Desktop 1440
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await desktop.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
const dpage = await desktop.newPage();
await dpage.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
await dpage.waitForTimeout(9000);
await dpage.screenshot({ path: path.join(OUT, '11-homepage-1440.png'), fullPage: true });
await dpage.goto(`${BASE}/pricing`, { waitUntil: 'load', timeout: 60000 });
await dpage.waitForTimeout(1100);
await dpage.screenshot({ path: path.join(OUT, '12-pricing-1440.png'), fullPage: true });
await dpage.goto(`${BASE}/legal/privacy`, { waitUntil: 'load', timeout: 60000 });
await dpage.waitForTimeout(1100);
await dpage.screenshot({ path: path.join(OUT, '13-privacy-1440-toc.png'), fullPage: true });
await desktop.close();

await browser.close();
console.log('Final screenshots saved to', OUT);
