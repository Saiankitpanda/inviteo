/** End-to-end screen cycle: load every screen, verify no errors/overflow,
 *  exercise the main action, and capture screenshots at phone + desktop widths. */
import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'shots', 'screen-cycle');
mkdirSync(OUT, { recursive: true });

const BASE = process.env.INVITE_BASE_URL || 'http://127.0.0.1:3001';
const DEMO_SESSION = { uid: 'demo-host-1', name: 'Aarav', email: 'aarav@example.com', phone: null };
const browser = await chromium.launch();
const results = [];

async function runScreen(ctx, { n, name, route, width, height, action, wait = 1400 }) {
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 70)));
  await page.goto(`${BASE}${route}`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(wait);
  let actionOk = 'n/a';
  if (action) {
    try {
      await action(page);
      await page.waitForTimeout(900);
      actionOk = 'ok';
    } catch (e) {
      actionOk = `FAILED: ${String(e).slice(0, 60)}`;
    }
  }
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const shot = `${String(n).padStart(2, '0')}-${name}-${width}.png`;
  await page.screenshot({ path: path.join(OUT, shot), fullPage: true });
  const status = errors.length === 0 && over <= 0 && actionOk !== 'FAILED' ? 'PASS' : 'FAIL';
  results.push({ n, name, width, status, over, errors, actionOk });
  console.log(`[${status}] ${shot}${errors.length ? ` errors: ${errors.join('|')}` : ''}${over > 0 ? ` overflow:${over}` : ''}${actionOk === 'ok' ? ` action:ok` : ''}`);
  await page.close();
}

// Phone cycle (390px)
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
await mobile.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);

await runScreen(mobile, { n: 1, name: 'landing', route: '/', width: 390, wait: 8500 }); // let banner appear
await runScreen(mobile, { n: 2, name: 'login', route: '/login', width: 390 });
await runScreen(mobile, { n: 3, name: 'sample', route: '/sample', width: 390, action: async (p) => {
  await p.locator('button[aria-pressed="false"]').first().click(); // emoji wallpaper toggle
} });
await runScreen(mobile, { n: 4, name: 'my-events', route: '/app', width: 390 });
await runScreen(mobile, { n: 5, name: 'templates', route: '/app/templates', width: 390, action: async (p) => {
  await p.locator('button[aria-label="Next theme"]').first().click(); // orbit next
} });
await runScreen(mobile, { n: 6, name: 'builder', route: '/app/events/new', width: 390, action: async (p) => {
  const title = p.locator('input[placeholder*="title" i], input[placeholder*="Rooftop" i], input[name="title"]').first();
  if (await title.count()) await title.fill('End-to-end Test Party');
} });
await runScreen(mobile, { n: 7, name: 'calendar', route: '/app/calendar', width: 390 });
await runScreen(mobile, { n: 8, name: 'cards', route: '/app/cards', width: 390 });
await runScreen(mobile, { n: 9, name: 'settings', route: '/app/settings', width: 390, action: async (p) => {
  await p.locator('button[aria-label^="Choose"]').first().click(); // avatar emoji
} });
await runScreen(mobile, { n: 10, name: 'help', route: '/help', width: 390, action: async (p) => {
  await p.fill('#faq-search', 'RSVP');
} });
await runScreen(mobile, { n: 11, name: 'support', route: '/support', width: 390 });
await runScreen(mobile, { n: 12, name: 'report', route: '/report', width: 390, action: async (p) => {
  await p.locator('button[aria-pressed="false"]').first().click(); // reason chip
} });
await runScreen(mobile, { n: 13, name: 'pricing', route: '/pricing', width: 390, action: async (p) => {
  await p.locator('button[aria-expanded="false"]').first().click(); // FAQ
} });
await runScreen(mobile, { n: 14, name: 'privacy', route: '/legal/privacy', width: 390 });
await runScreen(mobile, { n: 15, name: 'terms', route: '/legal/terms', width: 390 });
await runScreen(mobile, { n: 16, name: 'cookies', route: '/legal/cookies', width: 390 });
await runScreen(mobile, { n: 17, name: 'guidelines', route: '/legal/guidelines', width: 390 });
await mobile.close();

// Desktop cycle (1440px) — key screens
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await desktop.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
for (const [n, name, route] of [
  [18, 'landing', '/'],
  [19, 'templates', '/app/templates'],
  [20, 'builder', '/app/events/new'],
  [21, 'pricing', '/pricing'],
  [22, 'help', '/help'],
  [23, 'privacy', '/legal/privacy'],
]) {
  await runScreen(desktop, { n, name, route, width: 1440, wait: name === 'landing' ? 8500 : 1400 });
}
await desktop.close();
await browser.close();

const failed = results.filter((r) => r.status === 'FAIL');
console.log(`\n${results.length - failed.length}/${results.length} screens PASS`);
if (failed.length) failed.forEach((f) => console.log('FAIL:', f.name, f.width, JSON.stringify({ over: f.over, errors: f.errors, actionOk: f.actionOk })));
console.log('Screenshots:', OUT);
