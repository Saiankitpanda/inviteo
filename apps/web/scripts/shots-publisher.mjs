import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
const OUT = path.join(process.cwd(), 'scripts', 'shots', 'after');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const jobs = [
  ['/', 'homepage', 390], ['/', 'homepage', 1440],
  ['/about', 'about', 1440], ['/contact', 'contact', 390],
  ['/privacy-policy', 'privacy', 1440],
];
for (const [route, name, width] of jobs) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:3001${route}`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`), fullPage: route === '/' || route === '/privacy-policy' });
  await ctx.close();
  console.log('shot', name, width);
}
await browser.close();
