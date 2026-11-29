/**
 * Dev-only visual verification for the premium public invitation experience.
 *
 * Run against a local dev server with NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
 * (demo guest sessions then pass the preview gate without a real Google login).
 *
 *   node scripts/invite-screenshots.mjs [token]
 *
 * Screenshots land in scripts/shots/ and are for review only — never committed.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'shots');
const BASE = process.env.INVITE_BASE_URL || 'http://127.0.0.1:3001';
const TOKEN = process.argv[2] || 'screenshot-rooftop';

mkdirSync(OUT, { recursive: true });

const DEMO_SESSION = {
  uid: 'demo-guest-1',
  name: 'Riya',
  email: 'riya@example.com',
  phone: null,
};

const VIEWPORTS = [
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

const browser = await chromium.launch();
const errors = [];

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: 'no-preference',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`[${vp.name}] ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${vp.name}] console: ${msg.text()}`);
  });

  // Demo guest session so the preview gate is satisfied locally.
  await page.addInitScript((session) => {
    localStorage.setItem('inviteo-demo-session', JSON.stringify(session));
  }, DEMO_SESSION);

  const url = `${BASE}/i/${TOKEN}`;
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

  // Collapsed hero — wait for the interactive card slot
  const slot = page.locator('[role="button"][aria-label^="Open invitation"]');
  await slot.waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-1-collapsed.png`), fullPage: false });

  // Expand via the card (tap/click)
  await slot.click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-2-expanded-top.png`), fullPage: false });

  // Scroll through details to the RSVP panel
  await page.locator('#rsvp-panel').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-3-rsvp.png`), fullPage: false });

  // Collapse again (the collapse button sits under the card)
  if (vp.name === 'mobile-390') {
    await page.locator('button:has-text("Collapse invitation")').first().click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-4-collapsed-again.png`), fullPage: false });
  }

  await ctx.close();
}

// The shared sample page must be unchanged — the 3D card is the source of truth.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`[sample] ${err.message}`));
  await page.goto(`${BASE}/sample`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, 'sample-390.png'), fullPage: false });
  await ctx.close();
}

await browser.close();

if (errors.length) {
  console.log('Runtime errors captured:\n' + errors.slice(0, 20).join('\n'));
} else {
  console.log('No runtime errors captured.');
}
console.log('Screenshots written to', OUT);
