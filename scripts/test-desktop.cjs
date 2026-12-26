const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  let bad = 0;
  for (const p of ['/', '/contact', '/developers', '/account', '/workspace/login']) {
    await page.goto('http://localhost:3000' + p, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) { bad++; console.log(`✗ ${p}: overflow ${overflow}px`); }
    else console.log(`✓ ${p}`);
  }
  // console errors on key pages (including logged-in workspace pages)
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); });
  for (const p of ['/', '/developers', '/contact']) {
    await page.goto('http://localhost:3000' + p, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
  }
  // Register a customer and visit the new workspace module pages.
  await page.goto('http://localhost:3000/account', { waitUntil: 'domcontentloaded' });
  await page.click('button:has-text("Register")');
  await page.waitForTimeout(300);
  await page.fill('#acct-email', `desk-${Date.now()}@example.com`);
  await page.fill('#acct-password', 'test-pass-123');
  await page.check('#acct-consent');
  await page.click('button[type=submit]');
  await page.waitForTimeout(1500);
  for (const p of ['/workspace', '/workspace/yield', '/workspace/reports', '/workspace/notifications', '/workspace/team', '/workspace/integrations', '/workspace/help', '/workspace/profile', '/workspace/farms', '/workspace/alerts', '/workspace/ranking']) {
    await page.goto('http://localhost:3000' + p, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);
  }
  console.log('console errors:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  process.exit(bad ? 1 : 0);
})();