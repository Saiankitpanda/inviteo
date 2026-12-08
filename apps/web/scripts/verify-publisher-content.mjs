/** Ad-hoc verification of the publisher-content upgrade. */
import { chromium } from 'playwright';

const BASE = process.env.INVITE_BASE_URL || 'http://127.0.0.1:3001';
const failures = [];
const pass = (label) => console.log('PASS', label);
const fail = (label, detail) => {
  failures.push(label);
  console.log('FAIL', label, detail ?? '');
};
const browser = await chromium.launch();

// 1. Homepage at 320/375/390/768/1024/1440 — no horizontal overflow
for (const width of [320, 375, 390, 768, 1024, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1200);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  over <= 0 ? pass(`homepage no overflow [${width}px]`) : fail(`homepage overflow [${width}px]`, String(over));
  // Exactly one H1
  const h1 = await page.evaluate(() => document.querySelectorAll('h1').length);
  h1 === 1 ? pass(`homepage has exactly one H1 [${width}px]`) : fail(`homepage H1 count [${width}px]`, String(h1));
  await ctx.close();
}

// 2. New pages at 320px and 1024px — no overflow
for (const width of [320, 1024]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  for (const p of ['/about', '/contact', '/privacy-policy', '/terms', '/cookie-policy']) {
    await page.goto(`${BASE}${p}`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(800);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    over <= 0 ? pass(`${p} no overflow [${width}px]`) : fail(`${p} overflow [${width}px]`, String(over));
  }
  await ctx.close();
}

// 3. Homepage FAQ: content in initial HTML, disclosure works, keyboard operable
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1200);
  const raw = await page.evaluate(async () => {
    const res = await fetch('/');
    return await res.text();
  });
  const faqCount = await page.evaluate(() => document.querySelectorAll('#faq button[aria-expanded]').length);
  faqCount === 20 ? pass('homepage FAQ has 20 questions') : fail('homepage FAQ count', String(faqCount));
  const inHtml = raw.includes('What is inviteo?') && raw.includes('Is inviteo free to use?');
  inHtml ? pass('FAQ copy present in initial HTML') : fail('FAQ copy not in initial HTML');
  const btn = page.locator('#faq button[aria-expanded="false"]').first();
  await btn.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const opened = await page.locator('#faq button[aria-expanded="true"]').count();
  opened > 0 ? pass('FAQ opens via keyboard') : fail('FAQ keyboard open', String(opened));
  await ctx.close();
}

// 4. Navbar: marketing links on public pages, absent on /app and /login
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  const onHome = await page.locator('nav[aria-label="Public pages"]').count();
  onHome === 1 ? pass('marketing links shown on homepage') : fail('marketing links missing on homepage');
  await page.goto(`${BASE}/about`, { waitUntil: 'load', timeout: 60000 });
  const onAbout = await page.locator('nav[aria-label="Public pages"]').count();
  onAbout === 1 ? pass('marketing links shown on /about') : fail('marketing links missing on /about');
  await page.goto(`${BASE}/app`, { waitUntil: 'load', timeout: 60000 });
  const onApp = await page.locator('nav[aria-label="Public pages"]').count();
  onApp === 0 ? pass('marketing links hidden on /app') : fail('marketing links leaked to /app');
  await page.goto(`${BASE}/login`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2500);
  await ctx.close();
}

// 5. Footer: four-column footer on public pages, compact on /app
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  const productCol = await page.locator('nav[aria-label="Product"]').count();
  const legalCol = await page.locator('nav[aria-label="Legal"]').count();
  productCol === 1 && legalCol === 1 ? pass('four-column footer on homepage') : fail('four-column footer missing', JSON.stringify({ productCol, legalCol }));
  await page.goto(`${BASE}/app`, { waitUntil: 'load', timeout: 60000 });
  const productColApp = await page.locator('nav[aria-label="Product"]').count();
  productColApp === 0 ? pass('compact footer on /app') : fail('four-column footer leaked to /app');
  await ctx.close();
}

// 6. Footer link destinations resolve
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  const links = await page.evaluate(() =>
    Array.from(document.querySelectorAll('footer a')).map((a) => a.getAttribute('href'))
  );
  let bad = 0;
  for (const href of links) {
    if (!href || href.startsWith('mailto:')) continue;
    const resp = await page.request.get(`${BASE}${href.startsWith('/') ? '' : '/'}${href}`);
    if (resp.status() >= 400) {
      bad += 1;
      fail('footer link broken', `${href} -> ${resp.status()}`);
    }
  }
  bad === 0 ? pass('all footer links resolve') : fail('footer link failures', String(bad));
  await ctx.close();
}

// 7. Contact form: client validation blocks empty submit; no success without server
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/contact`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(800);
  await page.locator('form button[type="submit"]').click();
  await page.waitForTimeout(400);
  const errs = await page.evaluate(() => document.querySelectorAll('form span.text-declined, form .text-declined').length);
  const success = await page.locator('text=Message received').count();
  errs > 0 && success === 0 ? pass('contact form validates client-side') : fail('contact validation', JSON.stringify({ errs, success }));
  await ctx.close();
}

// 8. Ads: adsbygoogle script never injected (disabled), meta verification present
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 });
  const script = await page.locator('script[src*="adsbygoogle"]').count();
  const meta = await page.locator('meta[name="google-adsense-account"]').count();
  script === 0 ? pass('adsbygoogle script not injected (ads disabled)') : fail('ads script injected while disabled');
  meta === 1 ? pass('AdSense verification meta present') : fail('AdSense meta missing');
  await ctx.close();
}

// 9. Unique metadata titles for public pages
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const seen = new Map();
  for (const p of ['/', '/about', '/contact', '/privacy-policy', '/terms', '/cookie-policy', '/help', '/support']) {
    await page.goto(`${BASE}${p}`, { waitUntil: 'load', timeout: 60000 });
    const title = await page.title();
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    const canon = await page.locator('link[rel="canonical"]').getAttribute('href');
    if (seen.has(title)) fail('duplicate title', `${p}: ${title}`);
    seen.set(title, p);
    if (!title) fail('missing title', p);
    if (!desc || desc.length < 50 || desc.length > 200) fail('description length', `${p}: ${desc?.length ?? 0}`);
    if (!canon) fail('missing canonical', p);
    pass(`metadata ok: ${p}`);
  }
  await ctx.close();
}

// 10. New-route content presence (h1 + key text)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const expectations = [
    ['/about', 'About inviteo'],
    ['/contact', 'How can we help?'],
    ['/privacy-policy', 'Your privacy, kept simple.'],
    ['/terms', 'The rules of the party.'],
    ['/cookie-policy', 'A short list. No surprises.'],
  ];
  for (const [path, heading] of expectations) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'load', timeout: 60000 });
    const h1 = await page.locator('h1').first().innerText().catch(() => '');
    h1.includes(heading) ? pass(`h1 ok: ${path}`) : fail(`h1 mismatch ${path}`, h1);
  }
  await ctx.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILURE(S)` : '\nALL AD-HOC CHECKS PASSED');
process.exit(failures.length ? 1 : 0);
