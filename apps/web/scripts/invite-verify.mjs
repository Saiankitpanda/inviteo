/**
 * Dev-only layout/interaction verification for the public invitation experience.
 * Prints a machine-checkable report (no image inspection needed).
 *
 *   node scripts/invite-verify.mjs [token]
 */
import { chromium } from 'playwright';

const BASE = process.env.INVITE_BASE_URL || 'http://127.0.0.1:3001';
const TOKEN = process.argv[2] || 'screenshot-rooftop';

const DEMO_SESSION = { uid: 'demo-guest-1', name: 'Riya', email: 'riya@example.com', phone: null };
const results = [];
const check = (name, pass, detail = '') => results.push({ name, pass, detail });

const browser = await chromium.launch();

async function runViewport(name, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  await page.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
  await page.goto(`${BASE}/i/${TOKEN}`, { waitUntil: 'networkidle', timeout: 90000 });

  const slot = page.locator('[aria-label^="Open invitation"]');
  await slot.waitFor({ state: 'visible', timeout: 45000 });
  await page.waitForTimeout(600);

  const hero = await page.evaluate(() => {
    const el = document.querySelector('[aria-label^="Open invitation"]');
    const r = el.getBoundingClientRect();
    return {
      cardWidth: r.width,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      left: r.left,
      right: r.right,
      top: r.top,
      bottom: r.bottom,
      scrollW: document.documentElement.scrollWidth,
      expanded: el.getAttribute('aria-expanded'),
      cardCount: document.querySelectorAll('[class*="card3dWrap"]').length,
    };
  });

  check(`${name}: card within viewport (no x-clip)`, hero.left >= 0 && hero.right <= hero.viewportWidth, JSON.stringify(hero));
  check(`${name}: no horizontal overflow`, hero.scrollW <= hero.viewportWidth, `scrollW=${hero.scrollW} vw=${hero.viewportWidth}`);
  check(`${name}: single shared card node`, hero.cardCount === 1, `count=${hero.cardCount}`);
  check(`${name}: collapsed (aria-expanded=false)`, hero.expanded === 'false', `aria=${hero.expanded}`);
  if (name.startsWith('mobile')) {
    const ratio = hero.cardWidth / hero.viewportWidth;
    check(`${name}: card ≈85–90% of viewport width`, ratio > 0.8 && ratio < 0.95, `ratio=${ratio.toFixed(3)}`);
  } else {
    check(`${name}: desktop card capped (≤480px)`, hero.cardWidth <= 480, `w=${hero.cardWidth}`);
  }

  // Expand
  await slot.click();
  await page.waitForTimeout(1000);

  const expanded = await page.evaluate(() => {
    const card = document.querySelector('[class*="card3dWrap"]');
    const r = card.getBoundingClientRect();
    const details = document.querySelector('#invite-event-details-title');
    return {
      cardWidth: r.width,
      scrollW: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      detailsExists: Boolean(details),
      cardCount: document.querySelectorAll('[class*="card3dWrap"]').length,
      collapseVisible: Boolean([...document.querySelectorAll('button')].find((b) => b.textContent.includes('Collapse'))),
      barVisible: Boolean([...document.querySelectorAll('[aria-label="RSVP options"]')].find((b) => { const rr = b.getBoundingClientRect(); return rr.width > 0 && rr.height > 0; })),
      barBottomGap: (() => {
        const bar = [...document.querySelectorAll('[aria-label="RSVP options"]')][0];
        if (!bar) return null;
        const rr = bar.getBoundingClientRect();
        return window.innerHeight - rr.bottom;
      })(),
    };
  });

  // On mobile the details sit below the fold — scrolling must reveal them.
  if (name.startsWith('mobile')) {
    await page.locator('#invite-event-details-title').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const scrolled = await page.evaluate(() => {
      const el = document.querySelector('#invite-event-details-title');
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.top < window.innerHeight;
    });
    check(`${name}: scrolling reveals event details`, scrolled);
  }

  check(`${name}: expansion keeps single card`, expanded.cardCount === 1, `count=${expanded.cardCount}`);
  check(`${name}: expanded card wider than collapsed`, expanded.cardWidth > hero.cardWidth, `${hero.cardWidth}→${expanded.cardWidth}`);
  check(`${name}: event details present below card`, expanded.detailsExists);
  check(`${name}: collapse control present`, expanded.collapseVisible);
  check(`${name}: no horizontal overflow after expansion`, expanded.scrollW <= expanded.vw, `scrollW=${expanded.scrollW} vw=${expanded.vw}`);
  if (name.startsWith('mobile')) {
    check(`${name}: mobile RSVP bar pinned to bottom`, expanded.barVisible && expanded.barBottomGap !== null && expanded.barBottomGap <= 12, `gap=${expanded.barBottomGap}`);
  } else {
    check(`${name}: RSVP bar hidden on desktop`, !expanded.barVisible);
    const cols = await page.evaluate(() => {
      const card = document.querySelector('[class*="card3dWrap"]').getBoundingClientRect();
      const details = document.querySelector('#invite-event-details-title').getBoundingClientRect();
      return { cardRight: card.right, detailsLeft: details.left };
    });
    check(`${name}: two-column layout (card left, details right)`, cols.cardRight < cols.detailsLeft, JSON.stringify(cols));
  }

  // Scroll to RSVP panel + collapse
  await page.locator('#rsvp-panel').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const rsvpOk = await page.evaluate(() => {
    const panel = document.querySelector('#rsvp-panel');
    const dial = document.querySelector('[aria-label="Directional RSVP controller"]');
    return Boolean(panel && dial && dial.getBoundingClientRect().width > 0);
  });
  check(`${name}: RSVP panel with directional dial`, rsvpOk);

  if (name.startsWith('mobile')) {
    await page.locator('button:has-text("Collapse invitation")').first().click();
    await page.waitForTimeout(900);
    const back = await page.evaluate(() => {
      const el = document.querySelector('[aria-label^="Open invitation"]');
      const r = el.getBoundingClientRect();
      return { width: r.width, vw: window.innerWidth, left: r.left, right: r.right, scrollY: window.scrollY };
    });
    check(`${name}: collapse restores centred hero`, back.left >= 0 && back.right <= back.vw, JSON.stringify(back));
  }

  await ctx.close();
}

await runViewport('mobile-390', 390, 844);
await runViewport('mobile-320', 320, 640);
await runViewport('desktop-1440', 1440, 900);

// Sample page regression — the source of truth must still render its cards.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/sample`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(800);
  const sample = await page.evaluate(() => ({
    presets: document.querySelectorAll('[class*="previewShell"]').length,
    inlineCard: document.querySelectorAll('[class*="card3dWrap"]').length,
    scrollW: document.documentElement.scrollWidth,
    vw: window.innerWidth,
  }));
  check('sample: 4 preset cards + 1 inline 3D card', sample.presets === 4 && sample.inlineCard === 1, JSON.stringify(sample));
  check('sample: no horizontal overflow', sample.scrollW <= sample.vw);
  await ctx.close();
}

await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
for (const r of results) {
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
}
process.exit(failed.length ? 1 : 0);
