import { json, sameOrigin, tokenCall } from "./_util.js";
// Inloggen (code) of vernieuwen (refresh_token).
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const { code, refresh_token } = await request.json().catch(() => ({}));
  if (typeof code === "string" && code) return tokenCall(env, { code, grant_type: "authorization_code" });
  if (typeof refresh_token === "string" && refresh_token) return tokenCall(env, { refresh_token, grant_type: "refresh_token" });
  return json({ error: "bad request" }, 400);
}
