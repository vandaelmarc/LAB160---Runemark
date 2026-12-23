import { json, sameOrigin, configured } from "./_util.js";
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const { token } = await request.json().catch(() => ({}));
  if (typeof token !== "string" || !token || !configured(env)) return json({ error: "bad request" }, 400);
  const r = await fetch("https://www.strava.com/oauth/revoke", {
    method: "POST", headers: { Authorization: "Basic " + btoa(env.STRAVA_CLIENT_ID + ":" + env.STRAVA_CLIENT_SECRET) }, body: new URLSearchParams({ token }),
  });
  return json({ ok: r.ok }, r.ok ? 200 : 502);
}
