import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  // Quick create event
  await page.goto('http://localhost:3000/login');
  await page.locator('button:has-text("Host Demo")').click();
  await page.waitForURL('**/app');
  await page.locator('button:has-text("Create")').first().click();
  await page.waitForURL('**/app/events/new');
  await page.waitForTimeout(1500);
  
  await page.locator('input#event-title').fill('Space Tab Check');
  await page.locator('textarea').first().fill('Checking tabs');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  await page.locator('button:has-text("Publish")').first().click();
  await page.waitForTimeout(3000);
  
  console.log('\n=== EVENT PAGE ANALYSIS ===\n');
  
  // List all buttons
  const allButtons = await page.locator('button').allTextContents();
  console.log('All buttons on page:');
  allButtons.forEach((text, i) => {
    if (text.trim()) console.log(`  ${i + 1}. "${text.trim()}"`);
  });
  
  console.log('\n=== CHECKING FOR TABS ===\n');
  
  const tabKeywords = [
    'Overview',
    'Guest',
    'Space',
    'Collaborative',
    'Remind',
    'Invite',
    'Share'
  ];
  
  for (const keyword of tabKeywords) {
    const hasKeyword = allButtons.some(text => text.toLowerCase().includes(keyword.toLowerCase()));
    console.log(`${hasKeyword ? '✓' : '✗'} "${keyword}": ${hasKeyword ? 'found' : 'NOT FOUND'}`);
  }
  
  await page.screenshot({ path: '/opt/cursor/artifacts/event-page-current.png', fullPage: true });
  console.log('\n📸 Screenshot saved: /opt/cursor/artifacts/event-page-current.png\n');
  
  await browser.close();
})();
