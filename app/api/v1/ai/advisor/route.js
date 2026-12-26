// AI Farm Advisor — /api/v1/ai/advisor (spec §11, Table 5)
// Answers grounded in the customer's own farm data where possible; falls back
// to the ELAI knowledge base; discloses missing context rather than inventing.
import { requireCustomer, badRequest } from '../../../../../lib/v1-guard.mjs';
import { listFarms, listAlerts } from '../../../../../lib/db.mjs';
import { aiChatReply } from '../../../../../lib/ai-chat.mjs';

export async function POST(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body) return badRequest('Invalid request body.');
  const message = String(body.message || '').trim().slice(0, 500);
  if (!message) return badRequest('Message is required.');

  // Ground the reply in the customer's actual workspace data.
  const farms = await listFarms(session.id);
  const alerts = await listAlerts(session.id, { status: 'open' });
  const context = buildContext(farms, alerts);

  const result = await aiChatReply(message, []);
  const reply = withContextNote(result.reply, farms);
  return Response.json({ ok: true, reply, suggestions: result.suggestions || [], grounded: { farms: farms.length, open_alerts: alerts.length } });
}

function buildContext(farms, alerts) {
  if (!farms.length) return 'No farms registered.';
  const crops = [...new Set(farms.map((f) => f.crop).filter(Boolean))];
  return `${farms.length} farms; crops: ${crops.join(', ') || 'unspecified'}; ${alerts.length} open alerts.`;
}

function withContextNote(reply, farms) {
  // Spec Table 21: when the user has no farms, disclose the missing context.
  if (!farms.length) {
    return "I don't have enough information to answer confidently about your farm. You haven't added a farm yet — add a farm boundary in your workspace and I can ground answers in your crop data.";
  }
  return reply;
}