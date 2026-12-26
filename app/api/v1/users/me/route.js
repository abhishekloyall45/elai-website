// GET /api/v1/users/me — authenticated customer profile (spec §17.2)
// PUT /api/v1/users/me — update editable profile fields (spec §17.2)
// POST /api/v1/users/me — change password (spec §17.2)
import { requireCustomer, badRequest } from '../../../../../lib/v1-guard.mjs';
import { findCustomerById, getCustomerProfile, saveCustomerProfile, updateCustomerPassword, logAuthEvent } from '../../../../../lib/db.mjs';

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const customer = await findCustomerById(session.id);
  if (!customer) return Response.json({ ok: false, error: 'Account not found.' }, { status: 404 });
  const profile = (await getCustomerProfile(session.id)) || {};
  const prefs = safeJson(profile.preferences, {});
  return Response.json({
    ok: true,
    user: {
      id: customer.id,
      email: customer.email,
      name: customer.name,
      display_name: profile.display_name || '',
      job_title: profile.job_title || '',
      mobile: profile.mobile || '',
      language: profile.language || 'en',
      timezone: profile.timezone || '',
      created_at: customer.created_at,
      plan: prefs.plan || 'standard',
      preferences: prefs,
      notification_preferences: safeJson(profile.notification_preferences, {}),
    },
  });
}

export async function PUT(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');

  const existing = (await getCustomerProfile(session.id)) || {};
  const existingPrefs = safeJson(existing.preferences, {});
  const existingNotif = safeJson(existing.notification_preferences, {});
  const PLANS = ['standard', 'enterprise', 'programme'];
  const nextPlan = body.plan !== undefined
    ? (PLANS.includes(body.plan) ? body.plan : (existingPrefs.plan || 'standard'))
    : (existingPrefs.plan || 'standard');

  await saveCustomerProfile(session.id, {
    display_name: body.display_name !== undefined ? body.display_name : (existing.display_name || ''),
    job_title: body.job_title !== undefined ? body.job_title : (existing.job_title || ''),
    mobile: body.mobile !== undefined ? body.mobile : (existing.mobile || ''),
    language: body.language !== undefined ? body.language : (existing.language || 'en'),
    timezone: body.timezone !== undefined ? body.timezone : (existing.timezone || ''),
    preferences: { ...existingPrefs, plan: nextPlan, ...(body.preferences && typeof body.preferences === 'object' ? body.preferences : {}) },
    notification_preferences: { ...existingNotif, ...(body.notification_preferences && typeof body.notification_preferences === 'object' ? body.notification_preferences : {}) },
  });
  if (body.plan !== undefined) await logAuthEvent(session.id, 'plan_changed', `Plan preference → ${nextPlan}`);
  return Response.json({ ok: true });
}

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const current = String(body.current_password || '');
  const next = String(body.new_password || '');
  const confirm = String(body.confirm_password ?? next);
  if (next.length < 8) return badRequest('New password must be at least 8 characters.');
  if (next !== confirm) return badRequest('New password and confirmation do not match.');
  const changed = await updateCustomerPassword(session.id, current, next);
  if (!changed) return Response.json({ ok: false, error: 'Current password is incorrect.' }, { status: 403 });
  await logAuthEvent(session.id, 'password_changed', 'Password changed from profile settings');
  return Response.json({ ok: true });
}

function safeJson(text, fallback) {
  try { return JSON.parse(text) || fallback; } catch { return fallback; }
}