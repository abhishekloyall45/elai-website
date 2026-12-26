import PageChrome from '../../components/PageChrome.jsx';
import DataStreams3D from '../../components/three/DataStreams3D.jsx';
import { getSettings } from '../../lib/db.mjs';

export const revalidate = 3600;

export const metadata = {
  title: 'API & Developers — ELAI',
  description: 'Integrate ELAI satellite crop intelligence into your ERP, procurement and BI stack. Endpoint reference for the /api/v1 customer API.',
  alternates: { canonical: '/developers' },
};

const ENDPOINTS = [
  {
    method: 'POST', path: '/api/v1/auth/login',
    desc: 'Sign in with your ELAI account email and password. Sets a 7-day session cookie.',
    body: '{ "email": "you@example.com", "password": "…" }',
  },
  {
    method: 'POST', path: '/api/v1/auth/logout',
    desc: 'End the session and clear the cookie.', body: null,
  },
  {
    method: 'GET', path: '/api/v1/users/me',
    desc: 'Your profile: email, display name, language, timezone, notification preferences.', body: null,
  },
  {
    method: 'PUT', path: '/api/v1/users/me',
    desc: 'Update editable profile fields and notification preferences.',
    body: '{ "display_name": "…", "mobile": "…", "notification_preferences": { … } }',
  },
  {
    method: 'POST', path: '/api/v1/users/me',
    desc: 'Change your password (requires the current password).',
    body: '{ "current_password": "…", "new_password": "…", "confirm_password": "…" }',
  },
  {
    method: 'GET', path: '/api/v1/farms',
    desc: 'List your farms with crop, season, region, area and boundary.', body: null,
  },
  {
    method: 'POST', path: '/api/v1/farms',
    desc: 'Create a farm. Boundary GeoJSON (Polygon/MultiPolygon) is validated on save.',
    body: '{ "name": "…", "crop": "…", "area_hectares": 12.5, "boundary_geojson": "{ … }" }',
  },
  {
    method: 'PUT', path: '/api/v1/farms/:id',
    desc: 'Update a farm you own.', body: null,
  },
  {
    method: 'DELETE', path: '/api/v1/farms/:id',
    desc: 'Delete a farm you own.', body: null,
  },
  {
    method: 'GET', path: '/api/v1/alerts',
    desc: 'List alerts for your farms: severity, category, detected time, recommended action.', body: null,
  },
  {
    method: 'PATCH', path: '/api/v1/alerts',
    desc: 'Triage an alert: open → in_review → resolved / dismissed.',
    body: '{ "id": 12, "status": "resolved" }',
  },
  {
    method: 'GET', path: '/api/v1/activities',
    desc: 'List logged field activities (irrigation, spraying, harvest…).', body: null,
  },
  {
    method: 'POST', path: '/api/v1/activities',
    desc: 'Record a field activity against one of your farms.',
    body: '{ "farm_id": 3, "activity_type": "irrigation", "notes": "…" }',
  },
  {
    method: 'POST', path: '/api/v1/ai/advisor',
    desc: 'Ask the AI Farm Advisor. Answers are grounded in your workspace data where available.',
    body: '{ "message": "What should I check this week?" }',
  },
  {
    method: 'GET', path: '/api/v1/yields',
    desc: 'List yield forecasts for your farms. Filter with ?farm_id=3.', body: null,
  },
  {
    method: 'POST', path: '/api/v1/yields',
    desc: 'Record a yield forecast (crop, season, forecast yield, quality risk, harvest window).',
    body: '{ "farm_id": 3, "crop": "Potato", "forecast_yield": 42.5 }',
  },
  {
    method: 'PATCH', path: '/api/v1/yields',
    desc: 'Enter the actual yield against a forecast after harvest.',
    body: '{ "id": 7, "actual_yield": 40.1 }',
  },
  {
    method: 'GET', path: '/api/v1/export?type=farms',
    desc: 'Download a CSV export. Types: farms, alerts, activities, yields, ranking, season-report.', body: null,
  },
  {
    method: 'GET', path: '/api/v1/team',
    desc: 'List team members and roles. POST invites, PATCH changes a role, DELETE removes.', body: null,
  },
  {
    method: 'GET', path: '/api/v1/tickets',
    desc: 'Support tickets. POST raises one; /api/v1/tickets/:id adds replies and closes.', body: null,
  },
  {
    method: 'GET', path: '/api/v1/notifications',
    desc: 'In-app notification history. PATCH marks all read.', body: null,
  },
  {
    method: 'GET', path: '/api/v1/api-keys',
    desc: 'List your API keys (masked) and recent usage. POST creates a key — the full key is shown once.', body: null,
  },
];

const METHOD_COLOR = { GET: 'var(--green)', POST: '#7cc4ff', PUT: '#ffc857', PATCH: '#ffc857', DELETE: '#ff6b6b' };

export default async function DevelopersPage() {
  const settings = await getSettings();
  return (
    <PageChrome
      settings={settings}
      eyebrow="API & Developers"
      title="Plug ELAI into your stack."
      lead="The customer API behind the workspace — farms, alerts, activities and the AI advisor — available to every registered account. Same endpoints the web app uses."
      canvas={<div className="three-hero"><DataStreams3D /></div>}
    >
      <section className="section">
        <div className="container prose">
          <h2>Authentication</h2>
          <p>
            All <code>/api/v1/*</code> endpoints accept either a customer session cookie or an API key.
            Sign in with your ELAI account email and password at <code>POST /api/v1/auth/login</code>; the
            response sets a signed, httpOnly session cookie valid for 7 days. For server-to-server integrations,
            create an API key under <a href="/workspace/integrations" style={{ color: 'var(--green)' }}>Workspace → Integrations &amp; API</a>{' '}
            and send it as <code>Authorization: Bearer elai_…</code>. Requests without valid credentials return
            <code> 401 Authentication required.</code>
          </p>

          <h2>Endpoint reference</h2>
          <p>All endpoints are relative to your ELAI deployment (e.g. <code>https://elai-website-beta.vercel.app</code>).</p>
          <div className="table-scroll">
            <table className="admin-table wide">
              <thead>
                <tr><th>Method</th><th>Path</th><th>Description</th><th>Example body</th></tr>
              </thead>
              <tbody>
                {ENDPOINTS.map((e) => (
                  <tr key={e.method + e.path}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="badge" style={{ color: METHOD_COLOR[e.method], borderColor: METHOD_COLOR[e.method] }}>{e.method}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}><code>{e.path}</code></td>
                    <td style={{ color: 'var(--text-dim)' }}>{e.desc}</td>
                    <td style={{ color: 'var(--text-faint)', fontSize: '0.8rem', maxWidth: 320 }}>
                      {e.body ? <code>{e.body}</code> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Conventions</h2>
          <ul>
            <li>All responses are JSON: <code>{'{ "ok": true, … }'}</code> on success, <code>{'{ "ok": false, "error": "…" }'}</code> on failure.</li>
            <li>Errors carry standard HTTP statuses: 400 invalid input, 401 not signed in, 404 not found, 409 conflict, 503 read-only deployment.</li>
            <li>Farm boundaries must be GeoJSON Polygon or MultiPolygon with finite [lng, lat] pairs; they are validated server-side.</li>
            <li>Rate limits are not enforced during early access; abusive clients may be throttled at the edge.</li>
          </ul>

          <h2>Quick start</h2>
          <pre className="code-block"><code>{`# 1. Sign in — captures the session cookie
curl -c cookies.txt -X POST https://YOUR-DEPLOYMENT/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"email":"you@example.com","password":"your-password"}'

# 2. List your farms
curl -b cookies.txt https://YOUR-DEPLOYMENT/api/v1/farms

# 2b. …or use an API key for server-to-server calls
curl -H 'Authorization: Bearer elai_…' https://YOUR-DEPLOYMENT/api/v1/farms

# 3. Create a farm with a boundary
curl -b cookies.txt -X POST https://YOUR-DEPLOYMENT/api/v1/farms \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Block A","crop":"Potato","area_hectares":12.5}'`}</code></pre>

          <h2>Need more?</h2>
          <p>
            Enterprise deployments get custom API contracts, private deployments and ERP/BI integration.{' '}
            <a href="/contact">Book an enterprise demo</a> and tell us what you need to connect.
          </p>
        </div>
      </section>
    </PageChrome>
  );
}