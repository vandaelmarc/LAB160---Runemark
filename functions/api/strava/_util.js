// Gedeelde hulpfuncties voor de Strava-routes (Cloudflare Pages Functions).
// Het Client Secret staat alleen hier (omgevingsvariabele); tokens en routes worden niet bewaard of gelogd.
// Vanaf 4 januari 2027 bestaat https://api-v3.strava.com; uiterlijk 1 juni 2027 STRAVA_API daarop zetten.
export const API = env => env.STRAVA_API || "https://www.strava.com/api/v3";
export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function sameOrigin(request) {
  const site = request.headers.get("Sec-Fetch-Site"), o = request.headers.get("Origin");
  if (site && site !== "same-origin") return false;
  return !o || o === new URL(request.url).origin;
}
export const configured = env => /^\d+$/.test(env.STRAVA_CLIENT_ID || "") && !!env.STRAVA_CLIENT_SECRET;

export async function tokenCall(env, params) {
  if (!configured(env)) return json({ error: "not configured" }, 503);
  const r = await fetch("https://www.strava.com/oauth/token", {
    method: "POST", body: new URLSearchParams({ client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET, ...params }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) return json({ error: "strava" }, r.ok ? 502 : r.status);
  return json({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at });
}
/** Leest iets van Strava met het token van de browser en geeft enkel door wat pick() overhoudt. */
export async function read({ request, env }, path, pick) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "no token" }, 401);
  const r = await fetch(API(env) + path, { headers: { Authorization: auth } });
  if (!r.ok) return json({ error: "strava" }, r.status);
  return json(pick(await r.json()));
}
