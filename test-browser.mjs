import { chromium } from 'playwright';

async function runBrowserTests() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const viewports = [
    { width: 375, height: 667, name: '375px' },
    { width: 768, height: 1024, name: '768px' },
    { width: 1440, height: 900, name: '1440px' },
  ];

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    // 1. Home page
    await page.goto('http://127.0.0.1:3000/');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `docs/verification/home-${vp.name}.png` });

    // 2. Templates
    await page.goto('http://127.0.0.1:3000/app/templates');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `docs/verification/templates-${vp.name}.png` });

    // 3. Login
    await page.goto('http://127.0.0.1:3000/login');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `docs/verification/login-${vp.name}.png` });

    // 4. Event Studio / New Event
    await page.goto('http://127.0.0.1:3000/app/events/new');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `docs/verification/create-${vp.name}.png` });

    await context.close();
  }

  // 5. Test Public Invite with token
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:3000/i/a6d0d110c8146915c886621a7cd28301');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: `docs/verification/invite-1440px.png` });
  await context.close();

  await browser.close();
  console.log('✅ Browser screenshots successfully captured for verification!');
}

runBrowserTests().catch(console.error);
