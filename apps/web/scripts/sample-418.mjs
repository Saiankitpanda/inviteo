/** Sample the production homepage repeatedly at two viewports. */
import { chromium } from 'playwright';

const browser = await chromium.launch();
for (const width of [390, 1440, 320]) {
  for (let run = 1; run <= 3; run += 1) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 60)));
    await page.goto('https://www.inviteo.me/', { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(3000);
    console.log(`[${width}px run ${run}]`, errors.length ? `ERROR: ${errors.join(' | ')}` : 'clean');
    await ctx.close();
  }
}
await browser.close();
