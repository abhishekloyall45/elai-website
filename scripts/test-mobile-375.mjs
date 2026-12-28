// Mobile overflow check at 375px for the new/changed pages.
import { chromium } from 'playwright';

const BASE = 'http://localhost:3000';
const PAGES = [
  '/', '/app', '/contact', '/privacy', '/terms', '/developers', '/account',
  '/solutions', '/pricing', '/about', '/faq', '/data-security',
  '/workspace/login',
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
const page = await ctx.newPage();
let bad = 0;

for (const p of PAGES) {
  await page.goto(BASE + p, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) { bad++; console.log(`  ✗ ${p}: horizontal overflow ${overflow}px`); }
  else console.log(`  ✓ ${p}: no overflow`);
}

// Workspace pages need a logged-in customer.
const email = `mob-${Date.now()}@example.com`;
await page.goto(BASE + '/account');
await page.click('button:has-text("Register")');
await page.waitForTimeout(300);
await page.fill('#acct-email', email);
await page.fill('#acct-password', 'test-pass-123');
await page.check('#acct-consent');
await page.click('button[type=submit]');
await page.waitForTimeout(1200);

for (const p of ['/workspace', '/workspace/farms', '/workspace/ranking', '/workspace/alerts', '/workspace/activities', '/workspace/yield', '/workspace/reports', '/workspace/notifications', '/workspace/team', '/workspace/integrations', '/workspace/help', '/workspace/profile']) {
  await page.goto(BASE + p, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) { bad++; console.log(`  ✗ ${p}: horizontal overflow ${overflow}px`); }
  else console.log(`  ✓ ${p}: no overflow`);
}

await browser.close();
console.log(bad ? `${bad} page(s) with overflow` : 'All pages clean at 375px');
process.exit(bad ? 1 : 0);