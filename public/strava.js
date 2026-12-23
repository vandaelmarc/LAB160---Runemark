// Strava-koppeling in de browser: inloggen, token vernieuwen en activiteiten ophalen.
export const LOOKBACK = 28; // dagen
const KEY = "lab160.runemark.strava", STATE = "lab160.runemark.state", API = "/api/strava/";

const TYPES = {
  run: ["Run", "TrailRun", "NordicSki"], walk: ["Walk", "Hike", "Snowshoe", "Wheelchair", "BackcountrySki"],
  ride: ["Ride", "GravelRide", "MountainBikeRide", "EBikeRide", "EMountainBikeRide", "Handcycle", "Velomobile", "InlineSkate", "RollerSki"],
  swim: ["Swim"], row: ["Rowing", "Kayaking", "Canoeing", "StandUpPaddling"],
};
/** Vertaalt een Strava-activiteit naar een sport van Runemark. Virtuele ritten hebben nep-GPS en tellen als binnen. */
export function sportOf(a) {
  if (!a.gps || a.trainer || /^Virtual/.test(a.type)) return "indoor";
  return Object.keys(TYPES).find(k => TYPES[k].includes(a.type)) || "other";
}
export const hasRoute = sport => sport !== "indoor" && sport !== "other";

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const store = t => { try { t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY); } catch {} };
export const connected = () => !!load();
const fail = status => Object.assign(new Error("strava " + status), { status });
async function call(path, opt) {
  const r = await fetch(API + path, opt);
  if (!r.ok || !(r.headers.get("content-type") || "").includes("json")) throw fail(r.status);
  return r.json();
}
const post = (path, body) => call(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

export async function clientId() { try { return (await call("config")).client_id || null; } catch { return null; } }
export function login(id) {
  const state = crypto.randomUUID(); sessionStorage.setItem(STATE, state);
  // read_all: anders ontbreekt het stuk in je privacyzone en sluit een lus vanaf thuis niet
  location.href = "https://www.strava.com/oauth/authorize?" + new URLSearchParams({ client_id: id, redirect_uri: location.origin + "/", response_type: "code", approval_prompt: "auto", scope: "read,activity:read_all", state });
}
/** Handelt de terugkeer van Strava af. Geeft null (geen terugkeer), true of false. */
export async function finishLogin() {
  const q = new URLSearchParams(location.search), state = q.get("state");
  if (!state || !(q.get("code") || q.get("error"))) return null;
  history.replaceState(null, "", location.pathname);
  let want = null; try { want = sessionStorage.getItem(STATE); sessionStorage.removeItem(STATE); } catch {}
  if (!q.get("code") || state !== want || !/activity:read/.test(q.get("scope") || "")) return false;
  try { store(await post("token", { code: q.get("code") })); return true; } catch { return false; }
}
async function token() {
  const get = async () => {
    const t = load(); if (!t) throw fail(401);
    if (t.expires_at * 1000 > Date.now() + 120e3) return t.access_token;
    try { const n = await post("token", { refresh_token: t.refresh_token }); store(n); return n.access_token; }
    catch (e) { if (e.status === 400 || e.status === 401) { store(null); throw fail(401); } throw e; }
  };
  // één vernieuwing tegelijk, want Strava maakt het oude vernieuwingstoken meteen ongeldig
  return navigator.locks ? navigator.locks.request(KEY, get) : get();
}
async function read(path) {
  const t = await token();
  try { return await call(path, { headers: { Authorization: "Bearer " + t } }); }
  catch (e) { if (e.status === 401) store(null); throw e; }
}
export async function logout() { const t = load(); store(null); if (t) await post("revoke", { token: t.refresh_token }).catch(() => {}); }

/** Haalt alles op wat nog niet in known zit, van oud naar nieuw. Stopt netjes als Strava halverwege weigert. */
export async function fetchNew(known, now = Date.now()) {
  const list = (await read("activities?after=" + Math.floor(now / 1000 - LOOKBACK * 86400))).filter(a => !known.has(a.id));
  list.sort((x, y) => Date.parse(x.start) - Date.parse(y.start));
  const out = [];
  for (const a of list) {
    const sport = sportOf(a);
    let pts = [];
    if (hasRoute(sport)) {
      try { pts = (await read("route?id=" + a.id)).pts; }
      catch (e) { if (e.status === 404) pts = []; else { if (out.length) return { acts: out, error: e }; throw e; } }
    }
    out.push({ sid: a.id, sport: hasRoute(sport) && pts.length < 2 ? "indoor" : sport, start: Date.parse(a.start), sec: a.sec || 0, dist: a.dist || 0, pts });
  }
  return { acts: out };
}
