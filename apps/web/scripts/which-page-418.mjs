/** Find which production page throws React hydration error #418. */
import { chromium } from 'playwright';

const BASE = 'https://www.inviteo.me';
const pages = ['/', '/pricing', '/help', '/report', '/support', '/legal/privacy', '/legal/terms', '/legal/cookies', '/legal/guidelines', '/login', '/sample', '/app/templates'];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();

for (const path of pages) {
  const errors = [];
  const onErr = (e) => errors.push(e.message.slice(0, 80));
  page.on('pageerror', onErr);
  await page.goto(`${BASE}${path}`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);
  page.off('pageerror', onErr);
  console.log(path.padEnd(20), errors.length ? `ERRORS: ${errors.join(' | ')}` : 'clean');
}

await browser.close();
