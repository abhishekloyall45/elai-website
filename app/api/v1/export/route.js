// Workspace export — /api/v1/export?type=... (spec module 8: reports and exports)
// Streams CSV for farms, alerts, activities, yields or ranking. Auth via session cookie.
import { requireCustomer, badRequest } from '../../../../lib/v1-guard.mjs';
import { listFarms, listAlerts, listActivities, listYieldForecasts, logApiUsage } from '../../../../lib/db.mjs';

function csvCell(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function toCsv(header, rows) {
  return [header.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\r\n');
}

export async function GET(req) {
  const { session, error } = await requireCustomer(req);
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'farms';
  const stamp = new Date().toISOString().slice(0, 10);

  let csv = '';
  let filename = '';

  if (type === 'farms') {
    const farms = await listFarms(session.id);
    csv = toCsv(
      ['id', 'name', 'farm_code', 'crop', 'variety', 'season', 'sowing_date', 'irrigation', 'region', 'area_hectares', 'status', 'created_at'],
      farms.map((f) => [f.id, f.name, f.farm_code, f.crop, f.variety, f.season_name, f.sowing_date, f.irrigation_type, f.region, f.area_hectares, f.status, f.created_at])
    );
    filename = `elai-farms-${stamp}.csv`;
  } else if (type === 'alerts') {
    const alerts = await listAlerts(session.id);
    csv = toCsv(
      ['id', 'farm_id', 'category', 'severity', 'message', 'recommended_action', 'status', 'assigned_to', 'detected_at', 'resolved_at'],
      alerts.map((a) => [a.id, a.farm_id, a.category, a.severity, a.message, a.recommended_action, a.status, a.assigned_to, a.detected_at, a.resolved_at])
    );
    filename = `elai-alerts-${stamp}.csv`;
  } else if (type === 'activities') {
    const activities = await listActivities(session.id);
    csv = toCsv(
      ['id', 'farm_id', 'activity_type', 'notes', 'activity_date', 'created_at'],
      activities.map((a) => [a.id, a.farm_id, a.activity_type, a.notes, a.activity_date, a.created_at])
    );
    filename = `elai-activities-${stamp}.csv`;
  } else if (type === 'yields') {
    const forecasts = await listYieldForecasts(session.id);
    csv = toCsv(
      ['id', 'farm_id', 'season', 'crop', 'forecast_yield', 'unit', 'quality_risk', 'harvest_window', 'confidence', 'actual_yield', 'recorded_at'],
      forecasts.map((f) => [f.id, f.farm_id, f.season_name, f.crop, f.forecast_yield, f.unit, f.quality_risk, f.harvest_window, f.confidence, f.actual_yield, f.recorded_at])
    );
    filename = `elai-yields-${stamp}.csv`;
  } else if (type === 'ranking') {
    const [farms, alerts] = await Promise.all([listFarms(session.id), listAlerts(session.id, { status: 'open' })]);
    const openByFarm = {};
    for (const a of alerts) openByFarm[a.farm_id] = (openByFarm[a.farm_id] || 0) + 1;
    const rows = farms.map((f) => {
      const openAlerts = openByFarm[f.id] || 0;
      return { ...f, openAlerts, health: Math.max(0, 100 - openAlerts * 12) };
    }).sort((a, b) => b.health - a.health || (Number(b.area_hectares) || 0) - (Number(a.area_hectares) || 0));
    csv = toCsv(
      ['rank', 'name', 'crop', 'region', 'area_hectares', 'open_alerts', 'crop_health_score', 'season'],
      rows.map((f, i) => [i + 1, f.name, f.crop, f.region, f.area_hectares, f.openAlerts, f.health, f.season_name])
    );
    filename = `elai-field-ranking-${stamp}.csv`;
  } else if (type === 'season-report') {
    // Farm/season summary report (spec module 8)
    const [farms, alerts, activities, forecasts] = await Promise.all([
      listFarms(session.id), listAlerts(session.id), listActivities(session.id), listYieldForecasts(session.id),
    ]);
    const lines = ['ELAI season report', `Generated,${new Date().toISOString()}`, ''];
    lines.push('Farm,Crop,Season,Region,Area (ha),Open alerts,Total alerts,Activities,Forecast yield (t/ha),Actual yield (t/ha)');
    for (const f of farms) {
      const open = alerts.filter((a) => a.farm_id === f.id && a.status === 'open').length;
      const total = alerts.filter((a) => a.farm_id === f.id).length;
      const acts = activities.filter((a) => a.farm_id === f.id).length;
      const fc = forecasts.filter((x) => x.farm_id === f.id);
      lines.push([
        csvCell(f.name), csvCell(f.crop), csvCell(f.season_name), csvCell(f.region),
        f.area_hectares, open, total, acts,
        fc.length ? fc[0].forecast_yield : '', fc.length && fc[0].actual_yield !== null ? fc[0].actual_yield : '',
      ].join(','));
    }
    csv = lines.join('\r\n');
    filename = `elai-season-report-${stamp}.csv`;
  } else {
    await logApiUsage(session.id, 'GET', '/api/v1/export', 400);
    return badRequest('Unknown export type. Use farms, alerts, activities, yields, ranking or season-report.');
  }

  await logApiUsage(session.id, 'GET', `/api/v1/export?type=${type}`, 200);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}