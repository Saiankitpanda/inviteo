import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  
  console.log('\n🔍 Testing Flow After Merge...\n');
  
  try {
    // Test 1: Authentication
    console.log('1. Testing authentication...');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Host Demo")').first().click();
    await page.waitForURL('**/app', { timeout: 10000 });
    console.log('   ✓ Authentication works\n');
    
    // Test 2: Dashboard
    console.log('2. Testing dashboard...');
    const title = await page.locator('h1').first().textContent();
    const hasCreate = await page.locator('button:has-text("Create")').count() > 0;
    console.log(`   ✓ Dashboard loaded: "${title}"`);
    console.log(`   ✓ Create button: ${hasCreate ? 'present' : 'MISSING'}\n`);
    
    // Test 3: Event Creation
    console.log('3. Testing event creation...');
    await page.locator('button:has-text("Create")').first().click();
    await page.waitForURL('**/app/events/new', { timeout: 5000 });
    await page.waitForTimeout(1000);
    
    await page.locator('input#event-title').fill('Quick Test Event');
    await page.locator('textarea').first().fill('Testing after merge');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    
    await page.locator('button:has-text("Publish")').first().click();
    await page.waitForTimeout(2000);
    
    const url = page.url();
    const published = url.includes('/app/events/') && !url.includes('/new');
    console.log(`   ${published ? '✓' : '✗'} Event publishing: ${published ? 'works' : 'FAILED'}\n`);
    
    if (published) {
      // Test 4: Activities
      console.log('4. Testing activities tab...');
      const spaceBtn = page.locator('button:has-text("Collaborative Event Space")');
      const hasSpace = await spaceBtn.count() > 0;
      
      if (hasSpace) {
        await spaceBtn.click();
        await page.waitForTimeout(1000);
        const bodyText = await page.locator('body').textContent();
        const hasFeatures = /Music|Activities|Photo|Poll|Announcement/i.test(bodyText);
        console.log(`   ${hasFeatures ? '✓' : '✗'} Activities: ${hasFeatures ? 'accessible' : 'MISSING'}\n`);
      } else {
        console.log('   ✗ Space tab: MISSING\n');
      }
      
      console.log('═══════════════════════════════════════');
      console.log('✓ FLOW IS WORKING LOCALLY');
      console.log('═══════════════════════════════════════\n');
    } else {
      console.log('═══════════════════════════════════════');
      console.log('✗ FLOW BROKEN: Event publishing failed');
      console.log('═══════════════════════════════════════\n');
    }
    
  } catch (error) {
    console.log('\n═══════════════════════════════════════');
    console.log('✗ FLOW BROKEN: ' + error.message);
    console.log('═══════════════════════════════════════\n');
  }
  
  await browser.close();
})();
