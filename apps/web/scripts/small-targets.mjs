/** List small interactive targets on the homepage at 390px. */
import { chromium } from 'playwright';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3001/', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1500);
const small = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll('a, button, input, select, textarea, [role="button"]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.width < 40 || r.height < 40) {
      const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30);
      out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')} ${Math.round(r.width)}x${Math.round(r.height)} "${label}"`);
    }
  });
  return out;
});
console.log(small.join('\n'));
await browser.close();
