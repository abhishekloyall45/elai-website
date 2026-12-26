// GeoJSON boundary validation shared by farm API routes.
// Must parse, be a Polygon/MultiPolygon, and have finite numeric coordinate
// rings in valid lng/lat range. Keeps garbage out of the boundary column.
export function validateGeoJsonBoundary(text) {
  let geo;
  try { geo = JSON.parse(text); } catch { return { ok: false, error: 'Boundary must be valid GeoJSON.' }; }
  const type = geo && geo.type;
  if (type !== 'Polygon' && type !== 'MultiPolygon') {
    return { ok: false, error: 'Boundary must be a Polygon or MultiPolygon GeoJSON geometry.' };
  }
  const polys = type === 'Polygon' ? [geo.coordinates] : (geo.coordinates || []);
  if (!polys.length) return { ok: false, error: 'Boundary has no polygons.' };
  for (const poly of polys) {
    if (!Array.isArray(poly) || !poly.length || !Array.isArray(poly[0])) {
      return { ok: false, error: 'Boundary polygon coordinates are malformed.' };
    }
    for (const ring of poly) {
      if (!Array.isArray(ring) || ring.length < 4) {
        return { ok: false, error: 'Each boundary ring needs at least 4 positions.' };
      }
      for (const pos of ring) {
        if (!Array.isArray(pos) || pos.length < 2 || !Number.isFinite(pos[0]) || !Number.isFinite(pos[1])) {
          return { ok: false, error: 'Boundary coordinates must be finite [lng, lat] pairs.' };
        }
        if (Math.abs(pos[0]) > 180 || Math.abs(pos[1]) > 90) {
          return { ok: false, error: 'Boundary coordinates are out of range.' };
        }
      }
    }
  }
  return { ok: true };
}