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

console.log('== Customer panel modules (PDF spec) ==');
{
  const login = await post('/api/v1/auth/login', { email: testEmail, password: 'newpass-12345' });
  const cookie = (login.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
  const authed = { headers: { Cookie: cookie } };

  // Module 6: yield prediction
  const y = await post('/api/v1/yields', { farm_id: 0, season_name: 'Rabi 2026', crop: 'Potato', forecast_yield: 40, unit: 't/ha', quality_risk: 'low', harvest_window: 'Mar-Apr', confidence: 'high' }, authed);
  check('yield forecast recorded', y.status === 201 && y.json?.ok === true, JSON.stringify(y.json));
  const ys = await get('/api/v1/yields', authed);
  check('yield forecasts listed', ys.status === 200 && Array.isArray(ys.json?.forecasts) && ys.json.forecasts.length >= 1);
  const yid = ys.json?.forecasts?.[0]?.id;
  const ya = await fetch(BASE + '/api/v1/yields', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ id: yid, actual_yield: 38.5 }) });
  check('actual yield recorded', ya.status === 200 && (await ya.json())?.ok === true);

  // Module 10: team & roles
  const inv = await post('/api/v1/team', { email: `officer-${stamp}@example.com`, name: 'Field Officer', role: 'field_officer' }, authed);
  check('team invite recorded', inv.status === 201 && inv.json?.ok === true, JSON.stringify(inv.json));
  const self = await post('/api/v1/team', { email: testEmail, role: 'viewer' }, authed);
  check('cannot invite own address', self.status === 400);
  const team = await get('/api/v1/team', authed);
  check('team listed', team.status === 200 && Array.isArray(team.json?.members) && team.json.members.length >= 1);
  const mid = team.json?.members?.[0]?.id;
  const roleChg = await fetch(BASE + '/api/v1/team', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ id: mid, role: 'manager' }) });
  check('team role changed', roleChg.status === 200 && (await roleChg.json())?.ok === true);
  const memDel = await fetch(BASE + `/api/v1/team?id=${mid}`, { method: 'DELETE', headers: { Cookie: cookie } });
  check('team member removed', memDel.status === 200 && (await memDel.json())?.ok === true);

  // Module 13: support tickets
  const t = await post('/api/v1/tickets', { subject: 'Test ticket', body: 'Please check my farm data.', category: 'data' }, authed);
  check('ticket raised', t.status === 201 && t.json?.ok === true, JSON.stringify(t.json));
  const tid = t.json?.id;
  const tickets = await get('/api/v1/tickets', authed);
  check('tickets listed', tickets.status === 200 && Array.isArray(tickets.json?.tickets) && tickets.json.tickets.length >= 1);
  const rep = await post(`/api/v1/tickets/${tid}`, { body: 'Additional detail from customer.' }, authed);
  check('ticket reply added', rep.status === 201 && rep.json?.ok === true);
  const close = await fetch(BASE + `/api/v1/tickets/${tid}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ status: 'closed' }) });
  check('ticket closed', close.status === 200 && (await close.json())?.ok === true);

  // Module 9: notifications
  const n = await post('/api/v1/notifications', { type: 'test', title: 'Test notification', body: 'hello' }, authed);
  check('notification recorded', n.status === 201 && n.json?.ok === true);
  const ns = await get('/api/v1/notifications', authed);
  check('notifications listed', ns.status === 200 && Array.isArray(ns.json?.notifications) && ns.json.notifications.length >= 1);
  const nread = await fetch(BASE + '/api/v1/notifications', { method: 'PATCH', headers: { Cookie: cookie } });
  check('notifications marked read', nread.status === 200 && (await nread.json())?.ok === true);

  // Module 11: API keys — create, use via Bearer, revoke
  const k = await post('/api/v1/api-keys', { label: 'E2E test key' }, authed);
  check('API key created', k.status === 201 && /^elai_/.test(k.json?.key || ''), JSON.stringify(k.json));
  const keyAuth = { headers: { Authorization: `Bearer ${k.json?.key}` } };
  const viaKey = await get('/api/v1/farms', keyAuth);
  check('farms API works with Bearer key', viaKey.status === 200 && viaKey.json?.ok === true);
  const badKey = await get('/api/v1/farms', { headers: { Authorization: 'Bearer elai_deadbeef' } });
  check('invalid Bearer key rejected 401', badKey.status === 401);
  const keys = await get('/api/v1/api-keys', authed);
  check('API keys + usage listed', keys.status === 200 && Array.isArray(keys.json?.keys) && keys.json.keys.length >= 1 && Array.isArray(keys.json?.usage));
  const rev = await fetch(BASE + `/api/v1/api-keys?id=${k.json?.id}`, { method: 'DELETE', headers: { Cookie: cookie } });
  check('API key revoked', rev.status === 200 && (await rev.json())?.ok === true);
  const afterRev = await get('/api/v1/farms', keyAuth);
  check('revoked key rejected 401', afterRev.status === 401);

  // Module 8: exports
  for (const type of ['farms', 'alerts', 'activities', 'yields', 'ranking', 'season-report']) {
    const res = await fetch(`${BASE}/api/v1/export?type=${type}`, { headers: { Cookie: cookie } });
    const cd = res.headers.get('content-disposition') || '';
    check(`export ${type} downloads CSV`, res.status === 200 && (res.headers.get('content-type') || '').includes('text/csv') && cd.includes('.csv'));
  }
  const badExport = await get('/api/v1/export?type=nope', authed);
  check('unknown export type rejected', badExport.status === 400);

  // Module 12: plan preference
  const plan = await fetch(BASE + '/api/v1/users/me', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ plan: 'enterprise' }) });
  check('plan preference saved', plan.status === 200 && (await plan.json())?.ok === true);
  const me = await get('/api/v1/users/me', authed);
  check('plan reflected in profile', me.json?.user?.plan === 'enterprise', JSON.stringify(me.json?.user?.plan));

  // Module 5: alert response window + field notes
  const alerts = await get('/api/v1/alerts', authed);
  check('alerts listed (may be empty)', alerts.status === 200 && Array.isArray(alerts.json?.alerts));

  // Workspace pages render
  for (const p of ['/workspace', '/workspace/yield', '/workspace/reports', '/workspace/notifications', '/workspace/team', '/workspace/integrations', '/workspace/help', '/workspace/profile', '/workspace/farms', '/workspace/alerts', '/workspace/ranking']) {
    const page = await get(p, { headers: { Cookie: cookie } });
    check(`page ${p} renders`, page.status === 200);
  }

  // Unauthenticated access to new APIs is blocked
  for (const p of ['/api/v1/team', '/api/v1/tickets', '/api/v1/yields', '/api/v1/notifications', '/api/v1/api-keys']) {
    const un = await get(p);
    check(`${p} unauth 401`, un.status === 401);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);