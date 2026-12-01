/** Post-change verification of all reported issues. */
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
const failures = [];
const pass = (label) => console.log('PASS', label);
const fail = (label, detail) => {
  failures.push(label);
  console.log('FAIL', label, detail ?? '');
};

// ---------- 1. Notification dropdown overflow at 320/390 ----------
for (const width of [320, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  await ctx.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  const bell = page.locator('button[aria-label="Notifications"]').first();
  await bell.click();
  await page.waitForTimeout(700);
  const rect = await page.evaluate(() => {
    const el = document.querySelector('#notif-panel');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, width: r.width, vw: window.innerWidth };
  });
  if (!rect) fail(`notif panel [${width}px]`, 'panel not found');
  else if (rect.left < 0 || rect.right > rect.vw) fail(`notif panel [${width}px]`, JSON.stringify(rect));
  else pass(`notification panel fits viewport [${width}px]`);
  await page.screenshot({ path: path.join(OUT, `notifications-${width}.png`) });
  // Escape closes
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const closed = (await page.locator('#notif-panel').count()) === 0;
  closed ? pass(`Escape closes panel [${width}px]`) : fail(`Escape closes panel [${width}px]`);
  if (errors.length) fail(`page errors [${width}px]`, errors.join(' | '));
  await ctx.close();
}

// ---------- 2. Dock active state flows incl. /login ----------
const dock = await browser.newContext({ viewport: { width: 390, height: 844 } });
await dock.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
const dpage = await dock.newPage();
const dockActive = () => dpage.evaluate(() => {
  const items = Array.from(document.querySelectorAll('nav[aria-label="Primary application dock"] a, nav[aria-label="Primary application dock"] button'));
  const active = items.find((el) => el.className.includes('itemActive'));
  return { url: location.pathname, active: active ? active.getAttribute('title') : 'NONE' };
});

await dpage.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
await dpage.waitForTimeout(1500);
let s = await dockActive();
s.url === '/' && s.active === 'Home' ? pass('dock fresh load: Home active') : fail('dock fresh load', JSON.stringify(s));

await dpage.locator('nav[aria-label="Primary application dock"] a[title="Events"]').first().click();
await dpage.waitForTimeout(2500);
s = await dockActive();
s.url === '/app' && s.active === 'Events' ? pass('dock → Events: highlight moves') : fail('dock → Events', JSON.stringify(s));

// /login: local developer runs auto-sign-in (by design) and land on /app.
// The signed-out /login highlight is covered by tests/dockNav.test.ts.
await dpage.goto(`${BASE}/login`, { waitUntil: 'load', timeout: 60000 });
await dpage.waitForTimeout(2500);
s = await dockActive();
s.dockStillRendered = true;
s.url === '/app' && s.active === 'Events'
  ? pass('dock stays rendered through /login redirect (dev auto-signin)')
  : fail('dock after /login visit', JSON.stringify(s));
await dpage.screenshot({ path: path.join(OUT, 'dock-390.png') });

await dpage.locator('nav[aria-label="Primary application dock"] a[title="Home"]').first().click();
await dpage.waitForTimeout(2500);
s = await dockActive();
s.url === '/' && s.active === 'Home' ? pass('dock → Home: highlight returns') : fail('dock → Home', JSON.stringify(s));
await dock.close();

// ---------- 3. Homepage phone: notes stacked, banner present, no overflow ----------
const hp = await browser.newContext({ viewport: { width: 390, height: 844 } });
const hpage = await hp.newPage();
await hpage.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
let banner = false;
for (let t = 0; t < 13 && !banner; t += 1) {
  await hpage.waitForTimeout(1000);
  banner = await hpage.evaluate(() => Boolean(document.querySelector('[class*="notifBanner"]')));
}
banner ? pass('phone notification banner appears in the demo') : fail('phone notification banner');
const noteOverlap = await hpage.evaluate(() => {
  const notes = Array.from(document.querySelectorAll('[class*="note"]'));
  const phone = document.querySelector('[class*="phone"]');
  if (!notes.length || !phone) return null;
  const pr = phone.getBoundingClientRect();
  return notes.map((n) => {
    const r = n.getBoundingClientRect();
    return { overlapsPhone: !(r.bottom <= pr.top || r.top >= pr.bottom || r.right <= pr.left || r.left >= pr.right) };
  }).filter((x) => x.overlapsPhone).length;
});
noteOverlap === 0 ? pass('demo notes do not overlap the phone') : fail('demo notes overlap phone', String(noteOverlap));
const overflow = await hpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
overflow <= 0 ? pass('homepage has no horizontal overflow') : fail('homepage horizontal overflow', String(overflow));
await hpage.screenshot({ path: path.join(OUT, 'homepage-390-with-banner.png'), fullPage: true });
await hp.close();

// ---------- 4. New pages render without overflow; accordions + search work ----------
const pages = [
  { path: '/help', name: 'help' },
  { path: '/pricing', name: 'pricing' },
  { path: '/support', name: 'support' },
  { path: '/report', name: 'report' },
  { path: '/legal/privacy', name: 'legal-privacy' },
  { path: '/legal/terms', name: 'legal-terms' },
  { path: '/legal/cookies', name: 'legal-cookies' },
  { path: '/legal/guidelines', name: 'legal-guidelines' },
];
for (const width of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 } });
  const page = await ctx.newPage();
  for (const item of pages) {
    await page.goto(`${BASE}${item.path}`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(900);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    over <= 0 ? pass(`${item.name} no overflow [${width}px]`) : fail(`${item.name} overflow [${width}px]`, String(over));
    if (width === 390) await page.screenshot({ path: path.join(OUT, `${item.name}-390.png`), fullPage: true });
  }
  await ctx.close();
}

// Help search + accordion
const hctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const hpage2 = await hctx.newPage();
await hpage2.goto(`${BASE}/help`, { waitUntil: 'load', timeout: 60000 });
await hpage2.waitForTimeout(800);
await hpage2.fill('#faq-search', 'co-host');
await hpage2.waitForTimeout(400);
const matches = await hpage2.evaluate(() => document.body.innerText.includes('co-host') || document.body.innerText.includes('co-hosts'));
const countShown = await hpage2.evaluate(() => {
  const buttons = Array.from(document.querySelectorAll('button[aria-expanded]'));
  return buttons.length;
});
matches && countShown > 0 ? pass(`help search works (${countShown} results)`) : fail('help search', String(countShown));
await hpage2.locator('button[aria-expanded="false"]').first().click();
await hpage2.waitForTimeout(300);
const expanded = (await hpage2.locator('button[aria-expanded="true"]').count()) > 0;
expanded ? pass('help accordion opens') : fail('help accordion');
await hctx.close();

// Pricing FAQ accordion
const pctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const ppage = await pctx.newPage();
await ppage.goto(`${BASE}/pricing`, { waitUntil: 'load', timeout: 60000 });
await ppage.waitForTimeout(800);
await ppage.locator('button[aria-expanded="false"]').first().click();
await ppage.waitForTimeout(300);
const pExpanded = (await ppage.locator('button[aria-expanded="true"]').count()) > 0;
pExpanded ? pass('pricing FAQ accordion opens') : fail('pricing FAQ accordion');
await pctx.close();

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILURE(S)` : '\nALL CHECKS PASSED');
