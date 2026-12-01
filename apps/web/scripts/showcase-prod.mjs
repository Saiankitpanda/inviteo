/** Production showcase: verify the deployed fixes on www.inviteo.me + capture screenshots. */
import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'shots', 'production');
mkdirSync(OUT, { recursive: true });

const BASE = 'https://www.inviteo.me';
const browser = await chromium.launch();
const failures = [];
const pass = (label) => console.log('PASS', label);
const fail = (label, detail) => { failures.push(label); console.log('FAIL', label, detail ?? ''); };

// ---------- 1. THE fixed bug: signed-out dock stays visible on /login with Sign in neon ----------
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await mobile.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));

const dockState = () => page.evaluate(() => {
  const items = Array.from(document.querySelectorAll('nav[aria-label="Primary application dock"] a, nav[aria-label="Primary application dock"] button'));
  const active = items.find((el) => el.className.includes('itemActive'));
  return { url: location.pathname, dockExists: items.length > 0, active: active ? active.getAttribute('title') : 'NONE' };
});

await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(3000);
let s = await dockState();
s.url === '/' && s.active === 'Home' ? pass('homepage dock: Home highlighted') : fail('homepage dock', JSON.stringify(s));

await page.locator('nav[aria-label="Primary application dock"] a[title="Events"]').first().click();
await page.waitForTimeout(4000);
s = await dockState();
s.url === '/login' && s.dockExists && s.active === 'Sign in with Google'
  ? pass('signed-out tap Events → /login keeps dock, Sign in neon (THE FIX)')
  : fail('signed-out Events flow', JSON.stringify(s));
await page.screenshot({ path: path.join(OUT, '01-login-dock-390.png') });

await page.locator('nav[aria-label="Primary application dock"] a[title="Home"]').first().click();
await page.waitForTimeout(3500);
s = await dockState();
s.url === '/' && s.active === 'Home' ? pass('back Home: neon returns to Home') : fail('back Home', JSON.stringify(s));

// ---------- 2. Homepage phone notification banner ----------
let banner = false;
for (let t = 0; t < 14 && !banner; t += 1) {
  await page.waitForTimeout(1000);
  banner = await page.evaluate(() => Boolean(document.querySelector('[class*="notifBanner"]')));
}
banner ? pass('phone push-notification preview appears live') : fail('phone banner');
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
overflow <= 0 ? pass('homepage: no horizontal overflow') : fail('homepage overflow', String(overflow));
await page.screenshot({ path: path.join(OUT, '02-homepage-390-banner.png'), fullPage: true });

// ---------- 3. All new pages: 200 + no overflow at 390 and 1440 ----------
const pages = [
  { path: '/pricing', name: 'pricing' },
  { path: '/help', name: 'help' },
  { path: '/report', name: 'report' },
  { path: '/support', name: 'support' },
  { path: '/legal/privacy', name: 'privacy' },
  { path: '/legal/terms', name: 'terms' },
  { path: '/legal/cookies', name: 'cookies' },
  { path: '/legal/guidelines', name: 'guidelines' },
];
for (const width of [390, 1440]) {
  for (const item of pages) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(`${BASE}${item.path}`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(1200);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    over <= 0 ? pass(`${item.name} live, no overflow [${width}px]`) : fail(`${item.name} overflow [${width}px]`, String(over));
    if (width === 390) await page.screenshot({ path: path.join(OUT, `${String(pages.indexOf(item) + 3).padStart(2, '0')}-${item.name}-390.png`), fullPage: true });
  }
}
await page.setViewportSize({ width: 390, height: 844 });

// ---------- 4. Interactive checks: help search, help accordion, pricing accordion ----------
await page.goto(`${BASE}/help`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1000);
await page.fill('#faq-search', 'co-host');
await page.waitForTimeout(500);
const helpMatches = await page.evaluate(() => {
  const buttons = Array.from(document.querySelectorAll('button[aria-expanded]'));
  return buttons.length;
});
helpMatches > 0 ? pass(`help search live (${helpMatches} results)`) : fail('help search');
await page.locator('button[aria-expanded="false"]').first().click();
await page.waitForTimeout(400);
(await page.locator('button[aria-expanded="true"]').count()) > 0 ? pass('help accordion live') : fail('help accordion');

await page.goto(`${BASE}/pricing`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1000);
await page.locator('button[aria-expanded="false"]').first().click();
await page.waitForTimeout(400);
(await page.locator('button[aria-expanded="true"]').count()) > 0 ? pass('pricing accordion live') : fail('pricing accordion');

// ---------- 5. Desktop showcase screenshots ----------
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${BASE}/pricing`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, '12-pricing-1440.png'), fullPage: true });
await page.goto(`${BASE}/legal/privacy`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, '13-privacy-1440.png'), fullPage: true });
await page.goto(`${BASE}/help`, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, '14-help-1440.png'), fullPage: true });

await mobile.close();
await browser.close();

console.log(pageErrors.length ? `page errors: ${pageErrors.join(' | ')}` : 'no page errors');
console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join('; ')}` : '\nPRODUCTION: ALL CHECKS PASSED');
console.log('Screenshots:', OUT);
