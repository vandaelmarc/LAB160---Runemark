import { json, read } from "./_util.js";
export function onRequestGet(ctx) {
  const id = new URL(ctx.request.url).searchParams.get("id") || "";
  if (!/^\d{1,20}$/.test(id)) return json({ error: "bad request" }, 400);
  return read(ctx, `/activities/${id}/streams?keys=latlng&key_by_type=true`, s => ({ pts: (s.latlng && s.latlng.data) || [] }));
}
