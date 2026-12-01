/** Verify the hydration fix: production build + IST browser must be clean, badge = Dec 20. */
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:3001';
const browser = await chromium.launch();

for (const tz of ['Asia/Kolkata', 'Asia/Dubai', 'UTC', 'America/New_York']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: tz });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 70)));
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);
  const badge = await page.evaluate(() => {
    const days = Array.from(document.querySelectorAll('[class*="previewDate"] [class*="day"]'));
    return days.map((d) => d.textContent);
  });
  console.log(`[${tz.padEnd(18)}]`, errors.length ? `ERROR: ${errors.join(' | ')}` : `clean — badge days: ${badge.join(', ')}`);
  await ctx.close();
}

// /sample too (prerendered, InviteCardRenderer + EventPreview3D both fixed)
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 70)));
await page.goto(`${BASE}/sample`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(2500);
console.log('[sample IST]', errors.length ? `ERROR: ${errors.join(' | ')}` : 'clean');
await ctx.close();

await browser.close();
