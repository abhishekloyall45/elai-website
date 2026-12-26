// E2E smoke test for the Functionality-Document improvements.
// Run against a local server: node scripts/test-func-doc.mjs
const BASE = process.env.BASE || 'http://localhost:3000';

let passed = 0, failed = 0;
function check(name, ok, extra = '') {
  if (ok) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name} ${extra}`); }
}

async function get(path, opts = {}) {
  const res = await fetch(BASE + path, opts);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, text, json };
}
async function post(path, body, opts = {}) {
  const res = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => null), headers: res.headers };
}

const stamp = Date.now();
const testEmail = `functest-${stamp}@example.com`;
const testPass = 'test-pass-123';

console.log('== Public content fixes ==');
{
  const home = await get('/');
  check('home 200', home.status === 200);
  check('home: no "only platform of its kind" hero claim', !home.text.includes('only platform of its kind'));
  check('home: no "No cloudy days" marquee', !home.text.includes('No cloudy days'));
  check('home: cloud-aware monitoring present', home.text.includes('Cloud-aware monitoring'));
  check('home: 100K+ used for model variations', home.text.includes('100K+'));

  const app = await get('/app');
  check('app page: Play "Coming soon" state', app.text.includes('Coming soon'));

  const footer = home.text;
  check('footer: no public Admin link', !footer.includes('href="/admin"'));
  check('footer: current-year copyright', /© 202[5-9]/.test(footer));

  const news = await get('/news/sanghar-onion-thrips-detection');
  check('news post: 170+ onion farms (not 3170+)', news.text.includes('170+') && !news.text.includes('3,170') && !news.text.includes('3170 onion'));

  const privacy = await get('/privacy');
  check('privacy: cookies section', privacy.text.includes('Cookies'));
  check('privacy: data ownership section', privacy.text.includes('Data ownership'));
  check('privacy: retention section', /Retention/i.test(privacy.text));

  const terms = await get('/terms');
  check('terms: cloud fallback explained', terms.text.includes('cloud'));

  const devs = await get('/developers');
  check('developers page 200', devs.status === 200);
  check('developers: endpoint reference', devs.text.includes('/api/v1/farms'));
  check('developers: auth explained', devs.text.includes('Authentication'));
}

console.log('== Account vs Workspace explanation ==');
{
  const acct = await get('/account');
  check('account page explains Account vs Workspace', acct.text.includes('Account vs Workspace'));
}

console.log('== Demo form ==');
{
  const contact = await get('/contact');
  check('contact page has consent checkbox', contact.text.includes('cf-consent'));
  check('contact page states response time', contact.text.includes('2 business days'));

  // Submit without consent should be rejected client-side; server still accepts (graceful).
  const lead = await post('/api/leads', { name: 'Test', email: `lead-${stamp}@example.com`, org: '', phone: '', message: '', consent: true });
  check('lead API accepts consented submission', lead.status === 200 && lead.json?.ok === true);
}

console.log('== Customer registration + password reset ==');
{
  const reg = await post('/api/auth/register', { email: testEmail, password: testPass, name: 'Func Test' });
  check('register new customer', reg.status === 200 && reg.json?.ok === true, JSON.stringify(reg.json));

  // Wrong current password rejected
  const badReset = await post('/api/auth/password-reset', { email: testEmail, code: '000000', password: 'newpass-12345' });
  check('reset with wrong code rejected', badReset.status === 400);

  // Request a code
  const req = await post('/api/auth/password-reset', { email: testEmail });
  check('reset code issued', req.status === 200 && req.json?.ok === true && /^\d{6}$/.test(req.json?.code || ''), JSON.stringify(req.json));
  const code = req.json?.code;

  // Complete reset
  const done = await post('/api/auth/password-reset', { email: testEmail, code, password: 'newpass-12345' });
  check('reset completed with code', done.status === 200 && done.json?.ok === true, JSON.stringify(done.json));

  // Old password no longer works, new one does
  const oldLogin = await post('/api/v1/auth/login', { email: testEmail, password: testPass });
  check('old password rejected after reset', oldLogin.status === 401);
  const newLogin = await post('/api/v1/auth/login', { email: testEmail, password: 'newpass-12345' });
  check('new password works after reset', newLogin.status === 200 && newLogin.json?.ok === true);

  // Code is single-use
  const reuse = await post('/api/auth/password-reset', { email: testEmail, code, password: 'another-12345' });
  check('reset code is single-use', reuse.status === 400);

  // Unknown email -> 404
  const unknown = await post('/api/auth/password-reset', { email: 'nobody-${stamp}@example.com' });
  check('reset for unknown email returns 404', unknown.status === 404);
}

console.log('== Workspace: farms, ranking, alerts ==');
{
  // Login and capture cookie
  const login = await post('/api/v1/auth/login', { email: testEmail, password: 'newpass-12345' });
  const cookie = (login.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
  check('workspace login ok', login.status === 200 && !!cookie);

  const authed = { headers: { Cookie: cookie } };

  // Unauthed API still 401
  const unauth = await get('/api/v1/farms');
  check('farms API unauth 401', unauth.status === 401);

  // Create a farm
  const farm = await post('/api/v1/farms', { name: 'Test Farm', crop: 'Potato', region: 'Testland', area_hectares: 10 }, authed);
  check('farm created', farm.status === 201 && farm.json?.ok === true, JSON.stringify(farm.json));

  const farms = await get('/api/v1/farms', authed);
  check('farms listed', farms.status === 200 && Array.isArray(farms.json?.farms) && farms.json.farms.length >= 1, `status=${farms.status} raw=${JSON.stringify(farms.json).slice(0, 200)}`);

  // Ranking page renders for logged-in user
  const ranking = await get('/workspace/ranking', { headers: { Cookie: cookie } });
  check('ranking page 200', ranking.status === 200);
  check('ranking page has table', ranking.text.includes('Field Ranking'));

  // Workspace login page has forgot-password
  const wlogin = await get('/workspace/login');
  check('workspace login has forgot password', wlogin.text.includes('Forgot password'));
}

console.log('== Nav links ==');
{
  const home = await get('/');
  check('nav has API link', home.text.includes('href="/developers"'));
  check('footer links to workspace for customers', home.text.includes('href="/workspace"'));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);