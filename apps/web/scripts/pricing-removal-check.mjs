/** Verify the pricing removal on production + capture screenshots. */
import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'shots', 'pricing-removed');
mkdirSync(OUT, { recursive: true });

const BASE = 'https://www.inviteo.me';
const browser = await chromium.launch();
const results = [];
const check = (label, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
};

// 1. /pricing is gone (404)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const resp = await page.goto(`${BASE}/pricing`, { waitUntil: 'load', timeout: 60000 });
  check('/pricing returns 404', resp.status() === 404, `status ${resp.status()}`);
  await page.screenshot({ path: path.join(OUT, '01-pricing-404-390.png'), fullPage: true });
  await ctx.close();
}

// 2. Navbar + footer have no pricing link; footer says Always free (desktop 1440)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(3000);
  const scan = await page.evaluate(() => {
    const headerLinks = Array.from(document.querySelectorAll('header a')).map((a) => a.textContent.trim());
    const footerLinks = Array.from(document.querySelectorAll('footer a')).map((a) => a.textContent.trim());
    return {
      headerHasPricing: headerLinks.some((t) => /pricing/i.test(t)),
      footerHasPricing: footerLinks.some((t) => /pricing/i.test(t)),
      footerSaysAlwaysFree: document.querySelector('footer')?.textContent.includes('Always free') ?? false,
    };
  });
  check('navbar has no pricing link', !scan.headerHasPricing);
  check('footer has no pricing link', !scan.footerHasPricing);
  check('footer says "Always free"', scan.footerSaysAlwaysFree);
  await page.evaluate(() => {
    const f = document.querySelector('footer');
    if (f) f.scrollIntoView();
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, '02-footer-always-free-1440.png') });
  await ctx.close();
}

// 3. Help Centre: new free FAQ present, no pricing quick link (390)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/help`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2000);
  const scan = await page.evaluate(() => ({
    freeFaq: document.body.innerText.includes('Is inviteo really free?'),
    hasPricingLink: Array.from(document.querySelectorAll('a[href="/pricing"], a[href*="pricing"]')).length > 0,
  }));
  check('help centre has "Is inviteo really free?" FAQ', scan.freeFaq);
  check('help centre has no /pricing link', !scan.hasPricingLink);
  await page.screenshot({ path: path.join(OUT, '03-help-free-faq-390.png'), fullPage: true });
  await ctx.close();
}

await browser.close();
console.log(results.every(Boolean) ? '\nALL CHECKS PASSED' : `\n${results.filter((r) => !r).length} CHECK(S) FAILED`);
console.log('Screenshots:', OUT);
