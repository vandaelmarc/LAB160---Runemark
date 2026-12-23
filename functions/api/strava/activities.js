import { json, read } from "./_util.js";
export function onRequestGet(ctx) {
  const after = new URL(ctx.request.url).searchParams.get("after") || "";
  if (!/^\d{9,11}$/.test(after)) return json({ error: "bad request" }, 400);
  return read(ctx, `/athlete/activities?per_page=100&after=${after}`, l => l.map(a => ({
    id: String(a.id_str || a.id), type: a.sport_type || a.type, start: a.start_date, sec: a.moving_time, dist: a.distance,
    gps: Array.isArray(a.start_latlng) && a.start_latlng.length === 2, trainer: !!a.trainer,
  })));
}
