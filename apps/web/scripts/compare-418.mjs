/** Compare React #418 across old + new production builds. */
import { chromium } from 'playwright';

const targets = [
  { label: 'OLD (pre-change)', base: 'https://inviteo-cv0mcz49f-saiankitpandas-projects.vercel.app' },
  { label: 'NEW (current)', base: 'https://www.inviteo.me' },
];

const browser = await chromium.launch();
for (const target of targets) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 90)));
  await page.goto(`${target.base}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(4000);
  console.log(`${target.label} /      :`, errors.length ? errors.join(' | ') : 'clean');
  const errors2 = [];
  const onErr2 = (e) => errors2.push(e.message.slice(0, 90));
  page.on('pageerror', onErr2);
  await page.goto(`${target.base}/help`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);
  page.off('pageerror', onErr2);
  console.log(`${target.label} /help  :`, errors2.length ? errors2.join(' | ') : 'clean');
  await ctx.close();
}
await browser.close();
