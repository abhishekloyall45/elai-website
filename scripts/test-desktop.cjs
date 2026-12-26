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
  // console errors on key pages
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); });
  for (const p of ['/', '/developers', '/contact']) {
    await page.goto('http://localhost:3000' + p, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
  }
  console.log('console errors:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  process.exit(bad ? 1 : 0);
})();