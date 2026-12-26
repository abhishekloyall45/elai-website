const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 140)); });
  let bad = 0;
  for (const p of ['/', '/developers', '/contact', '/app', '/news', '/ai-platform', '/enterprise']) {
    await page.goto('http://localhost:3000' + p, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) { bad++; console.log(`✗ ${p}: overflow ${overflow}px`); }
    else console.log(`✓ ${p}`);
  }
  console.log('console errors:', errors.length ? [...new Set(errors)].join(' | ') : 'none');
  await browser.close();
  process.exit(bad || errors.length ? 1 : 0);
})();