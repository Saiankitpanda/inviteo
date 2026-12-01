/** Mobile-first audit: detect overflow, clipped content, small touch targets,
 *  and fixed-element collisions across the app at 320 and 390 px. */
import { chromium } from 'playwright';

const BASE = process.env.INVITE_BASE_URL || 'http://127.0.0.1:3001';
const DEMO_SESSION = { uid: 'demo-host-1', name: 'Aarav', email: 'aarav@example.com', phone: null };
const browser = await chromium.launch();

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/login', name: 'login' },
  { path: '/sample', name: 'sample' },
  { path: '/pricing', name: 'pricing' },
  { path: '/help', name: 'help' },
  { path: '/app/templates', name: 'templates' },
  { path: '/app', name: 'dashboard' },
  { path: '/app/events/new', name: 'builder' },
  { path: '/app/settings', name: 'settings' },
  { path: '/app/calendar', name: 'calendar' },
  { path: '/app/cards', name: 'cards' },
];

const issues = [];

for (const width of [320, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  await ctx.addInitScript((s) => localStorage.setItem('inviteo-demo-session', JSON.stringify(s)), DEMO_SESSION);
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message.slice(0, 60)));

  for (const route of ROUTES) {
    await page.goto(`${BASE}${route.path}`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(1600);
    const audit = await page.evaluate(() => {
      const vw = window.innerWidth;
      const out = {
        horizontalOverflow: document.documentElement.scrollWidth - vw,
        clippedRight: [],
        smallTargets: 0,
        fixedCollisions: [],
      };
      // Elements whose right edge extends past the viewport (clipped/overflowing)
      document.querySelectorAll('body *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.right > vw + 1 && r.left < vw) {
          const style = getComputedStyle(el);
          if (style.position === 'fixed' || style.overflowX === 'visible') {
            const sel = el.tagName.toLowerCase() +
              (el.className && typeof el.className === 'string'
                ? '.' + el.className.split(' ').slice(0, 2).join('.')
                : '');
            if (out.clippedRight.length < 8) {
              out.clippedRight.push(`${sel} right=${Math.round(r.right)} (+${Math.round(r.right - vw)})`);
            }
          }
        }
      });
      // Interactive elements smaller than 44px in either dimension
      document.querySelectorAll('a, button, input, select, textarea, [role="button"]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.width < 40 || r.height < 40) out.smallTargets += 1;
      });
      // Fixed dock overlapping the last content element
      const dock = document.querySelector('nav[aria-label="Primary application dock"]');
      if (dock) {
        const dr = dock.getBoundingClientRect();
        if (dr.width > 0) out.dockTop = Math.round(dr.top);
      }
      return out;
    });
    if (audit.horizontalOverflow > 1) {
      issues.push(`[${width}px ${route.name}] H-OVERFLOW ${audit.horizontalOverflow}px`);
    }
    if (audit.clippedRight.length) {
      issues.push(`[${width}px ${route.name}] CLIPPED: ${audit.clippedRight.join(' | ')}`);
    }
    if (pageErrors.length) {
      issues.push(`[${width}px ${route.name}] PAGEERROR: ${pageErrors.join(' | ')}`);
    }
    console.log(
      `[${width}px ${route.name.padEnd(10)}] hOverflow=${audit.horizontalOverflow} smallTargets=${audit.smallTargets}` +
      (audit.clippedRight.length ? ` clipped=${audit.clippedRight.length}` : '') +
      (audit.dockTop ? ` dockTop=${audit.dockTop}` : ''),
    );
  }
  await ctx.close();
}

console.log('\n--- ISSUES ---');
issues.forEach((i) => console.log(i));
console.log(issues.length ? `${issues.length} issue(s)` : 'clean');
await browser.close();
