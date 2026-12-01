/** Final: production hydration check in an India-timezone browser. */
import { chromium } from 'playwright';

const browser = await chromium.launch();
for (const tz of ['Asia/Kolkata', 'Asia/Dubai', 'UTC', 'America/New_York']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: tz });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 60)));
  await page.goto('https://www.inviteo.me/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);
  const badge = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[class*="previewDate"] [class*="day"]')).map((d) => d.textContent),
  );
  console.log(`[${tz.padEnd(18)}]`, errors.length ? `ERROR: ${errors.join(' | ')}` : `clean — badge days: ${badge.join(', ')}`);
  await ctx.close();
}
await browser.close();
