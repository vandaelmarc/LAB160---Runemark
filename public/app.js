import * as G from "./game.js";
import { parseFile, meters } from "./parse.js";
import * as Strava from "./strava.js";
import { T, LANGS, fill } from "./i18n.js";
import { latLngToCell, cellToBoundary, cellToLatLng, cellsToMultiPolygon } from "./vendor/h3.js";

const $ = id => document.getElementById(id), KEY = "lab160.runemark", WORK = "lab160.workouts";
const WORKOUT_APP = "https://lab160-workout.pages.dev/";
const COL = { me: "#19b9d3", fr: "#ffb020", br: "#f2476a" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };

let lang = LANGS.includes(get("lab160.lang")) ? get("lab160.lang") : LANGS.includes(navigator.language.slice(0, 2)) ? navigator.language.slice(0, 2) : "nl";
let real = load(), S = real, demo = false, sel = null, fresh = [], noBase = false, noGl = false, tries = 0, retry = 0;
let svId = null, svBusy = false, svAt = 0, svErr = "";
const t = (k, v) => fill(k.split(".").reduce((o, p) => o[p], T[lang]), v);
const now = () => Date.now();
const fmt = (n, d = 0) => n.toLocaleString(lang, { maximumFractionDigits: d, minimumFractionDigits: d });

function valid(s) { return s && s.v === 1 && s.cells && s.seen && Array.isArray(s.acts) && Array.isArray(s.log) && Number.isFinite(s.week) && Number.isFinite(s.stones); }
function load() { try { const s = JSON.parse(get(KEY)); if (valid(s)) return s; } catch {} return G.newState(Date.now()); }
function save() { G.scrub(real, now()); if (!demo && !put(KEY, JSON.stringify(real))) toast(t("full")); }

// ---------- kaart ----------
const text = (id, cls, size, min, max) => ({ id, type: "symbol", source: "osm", "source-layer": "place", minzoom: min, maxzoom: max, filter: ["match", ["get", "class"], cls, true, false],
  layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": size }, paint: { "text-color": "#d5e8ec", "text-halo-color": "#0a1d21", "text-halo-width": 1.6 } });
const road = (id, cls, color, w, min) => ({ id, type: "line", source: "osm", "source-layer": "transportation", minzoom: min, filter: ["match", ["get", "class"], cls, true, false], layout: { "line-cap": "round", "line-join": "round" },
  paint: { "line-color": color, "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 9, w * .3, 13, w, 17, w * 6] } });
const TILES = "https://tiles.openfreemap.org/planet";
const empty = { type: "FeatureCollection", features: [] };
const style = {
  version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: {
    osm: { type: "vector", url: TILES, attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © OpenMapTiles, © OpenStreetMap' },
    cells: { type: "geojson", data: empty }, edge: { type: "geojson", data: empty }, fog: { type: "geojson", data: empty }, forts: { type: "geojson", data: empty }, sel: { type: "geojson", data: empty }
  },
  layers: [
    { id: "bg", type: "background", paint: { "background-color": "#143038" } },
    { id: "green", type: "fill", source: "osm", "source-layer": "landcover", filter: ["match", ["get", "class"], ["wood", "grass"], true, false], paint: { "fill-color": "#1a4444", "fill-opacity": .75 } },
    { id: "water", type: "fill", source: "osm", "source-layer": "water", paint: { "fill-color": "#071a22" } },
    { id: "river", type: "line", source: "osm", "source-layer": "waterway", paint: { "line-color": "#071a22", "line-width": 1.8 } },
    { id: "build", type: "fill", source: "osm", "source-layer": "building", minzoom: 14, paint: { "fill-color": "#1e424b" } },
    road("path", ["path", "track"], "#38616a", .8, 13), road("minor", ["minor", "service"], "#3d6771", 1.3, 12),
    road("major", ["primary", "secondary", "tertiary", "trunk"], "#4e7d88", 2.2, 8), road("motor", ["motorway"], "#6696a1", 3, 6),
    { id: "cells", type: "fill", source: "cells", paint: { "fill-color": ["match", ["get", "o"], "me", COL.me, "fr", COL.fr, COL.br], "fill-opacity": ["get", "a"] } },
    { id: "grid", type: "line", source: "cells", minzoom: 12.5, paint: { "line-color": "#0a1d21", "line-width": 1, "line-opacity": .45 } },
    { id: "fog", type: "fill", source: "fog", paint: { "fill-color": "#0a1d21", "fill-opacity": .72 } },
    { id: "edge", type: "line", source: "edge", layout: { "line-join": "round" }, paint: { "line-color": ["match", ["get", "o"], "me", "#8ff0ff", "fr", "#ffd27a", "#ff9db1"], "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.2, 15, 3.5] } },
    { id: "sel", type: "line", source: "sel", paint: { "line-color": "#fff", "line-width": 4 } },
    { id: "forts", type: "symbol", source: "forts", layout: { "icon-image": ["concat", "fort", ["get", "f"]], "icon-size": ["interpolate", ["linear"], ["zoom"], 11, .28, 15, .6], "icon-allow-overlap": true } },
    text("village", ["village", "suburb", "neighbourhood"], 12, 11.5, 16), text("town", ["town", "city"], 15, 6, 15)
  ]
};
let map = null, ready = false;
try {
  map = new maplibregl.Map({ container: "map", style, center: [5.4, 51], zoom: 9, attributionControl: false, dragRotate: false, pitchWithRotate: false, maxZoom: 17 });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  // achtergrondkaart: na een storing opnieuw proberen, en de melding weghalen zodra er tegels binnenkomen
  map.on("error", e => {
    if (e.sourceId !== "osm" || retry) return;
    if (!noBase) { noBase = true; note(); }
    retry = setTimeout(() => { retry = 0; tries++; map.getSource("osm").setUrl(TILES); }, Math.min(60, 3 * 2 ** tries) * 1000);
  });
  map.on("sourcedata", e => { if (e.sourceId === "osm" && e.tile && e.tile.state === "loaded" && (noBase || retry)) { clearTimeout(retry); retry = tries = 0; noBase = false; note(); } });
  map.on("click", e => { const c = latLngToCell(e.lngLat.lat, e.lngLat.lng, G.RES); sel = sel === c ? null : c; tile(); });
  map.on("style.load", () => { for (const n of [1, 2, 3]) map.addImage("fort" + n, fortIcon(n), { pixelRatio: 2 }); ready = true; paint(); frame(false); });
} catch { noGl = true; }

function fortIcon(n) { // toren met evenveel ramen als het niveau
  const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d");
  x.lineJoin = "round"; x.lineWidth = 7; x.strokeStyle = "#0a1d21"; x.fillStyle = "#fff"; x.beginPath();
  for (const [i, p] of [[14, 14], [30, 14], [30, 26], [40, 26], [40, 14], [56, 14], [56, 26], [66, 26], [66, 14], [82, 14], [82, 44], [74, 50], [74, 84], [22, 84], [22, 50], [14, 44]].entries()) x[i ? "lineTo" : "moveTo"](...p);
  x.closePath(); x.stroke(); x.fill(); x.fillStyle = "#0b7285";
  for (let i = 0; i < n; i++) x.fillRect(48 - n * 7.5 + i * 15 + 3, 54, 9, 18);
  return x.getImageData(0, 0, 96, 96);
}
const poly = c => { const b = cellToBoundary(c, true); return b; };
const known = c => S.seen[fogCell(c)];
function fogCell(c) { const [a, b] = cellToLatLng(c); return latLngToCell(a, b, G.FOG_RES); }
function paint() {
  if (!ready) return;
  const n = now(), f = [], forts = [], by = { me: [], fr: [], br: [] };
  for (const c in S.cells) {
    const q = S.cells[c];
    if (q.o !== "me" && !known(c)) continue;
    const life = q.o === "me" ? Math.max(0, Math.min(1, G.daysLeft(S, c, n) / G.LOST)) : 1;
    f.push({ type: "Feature", properties: { o: q.o, a: q.o === "me" ? .16 + .5 * life : .42 }, geometry: { type: "Polygon", coordinates: [poly(c)] } });
    by[q.o].push(c);
    if (q.f) { const [a, b] = cellToLatLng(c); forts.push({ type: "Feature", properties: { f: q.f }, geometry: { type: "Point", coordinates: [b, a] } }); }
  }
  const set = (id, features) => map.getSource(id).setData({ type: "FeatureCollection", features });
  set("cells", f); set("forts", forts);
  set("edge", Object.entries(by).filter(e => e[1].length).map(([o, l]) => ({ type: "Feature", properties: { o }, geometry: { type: "MultiLineString", coordinates: cellsToMultiPolygon(l, true).flat() } })));
  const seen = Object.keys(S.seen), hole = seen.length ? cellsToMultiPolygon(seen, true) : [];
  const world = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  set("fog", seen.length ? [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [[world, ...hole.map(p => p[0])], ...hole.flatMap(p => p.slice(1).map(r => [r]))] } }] : []);
  set("sel", sel ? [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [poly(sel)] } }] : []);
}
function frame(anim = true, list) {
  if (!map) return;
  let l = list && list.length ? list : G.own(S, "me");
  if (!l.length) return;
  if (!list) { const a = G.areas(S).sort((x, y) => y.length - x.length)[0], o = cellToLatLng(a[0]); l = l.filter(c => meters(cellToLatLng(c), o) < 25000); }
  const b = new maplibregl.LngLatBounds();
  for (const c of l) { const [a, d] = cellToLatLng(c); b.extend([d, a]); }
  map.fitBounds(b, { padding: 70, maxZoom: 15, animate: anim && !matchMedia("(prefers-reduced-motion:reduce)").matches, duration: 900 });
}

// ---------- Claire en logboek ----------
const foesLine = (o, key) => G.FOES.filter(x => o[x]).map(x => t("say." + key, { n: o[x], x: t(x) }));
function story(e) {
  const p = [];
  if (e.k === "act") {
    if (e.cls === "smith") p.push(e.stones ? t("say.smith", { n: e.stones }) : t("say.short"));
    else if (e.cls === "sail") p.push(e.areas > 1 ? t("say.sail", { a: e.areas, n: e.fresh }) : t("say.scout"));
    else if (e.gain) { p.push(t("say.raid", { n: e.gain })); if (e.loop) p.push(t("say.loop", { n: e.loop })); p.push(...foesLine(e.foe, "foe")); }
    else p.push(t("say.fresh", { n: e.fresh }));
  } else {
    if (e.k === "week") {
      p.push(...foesLine(e.lost, "lost")); if (!p.length && !e.held) p.push(t("say.quiet"));
      if (e.held) p.push(t("say.held", { n: e.held }));
      const f = e.feud.fr + e.feud.br; if (f) p.push(t("say.feud", { n: f }));
    }
    if (e.faded) p.push(t("say.faded", { n: e.faded }));
  }
  return p.join(" ");
}
/** Voegt meerdere weekverslagen samen tot één, zodat Claire zich niet herhaalt. */
function merge(l) {
  const w = l.filter(e => e.k !== "act"); if (w.length < 2) return l;
  const m = { k: "week", lost: { fr: 0, br: 0 }, feud: { fr: 0, br: 0 }, held: 0, faded: 0 };
  for (const e of w) { m.faded += e.faded || 0; m.held += e.held || 0; if (e.lost) for (const o of G.FOES) { m.lost[o] += e.lost[o]; m.feud[o] += e.feud[o]; } }
  return [...l.filter(e => e.k === "act"), m];
}
/** Verslag in één of enkele zinnen; veel activiteiten tegelijk worden opgeteld. */
function report(l) {
  const a = l.filter(e => e.k === "act"); l = merge(l);
  if (a.length < 3) return l.slice(0, 4).map(story).join(" ");
  const sum = k => a.reduce((n, e) => n + e[k], 0), p = [t("say.bulk", { n: a.length })];
  if (sum("gain")) p.push(t("say.raid", { n: sum("gain") })); if (sum("stones")) p.push(t("say.smith", { n: sum("stones") }));
  return [...p, ...l.filter(e => e.k !== "act").map(story)].join(" ");
}
function strava() {
  const on = Strava.connected(), el = $("strava");
  el.hidden = demo || !(svId || on); if (el.hidden) return;
  el.innerHTML = on ? `<div class="row"><button class="btn" data-a="svget"${svBusy ? " disabled" : ""}>${t(svBusy ? "svBusy" : "svGet")}</button><span class="help" style="margin:0">${svErr ? t(svErr) : svAt ? t("svAt", { x: new Date(svAt).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }) }) : t("svOn")}</span></div>`
    : `<button class="cta strava" data-a="svon">${t("svConnect")}</button><p class="help">${svErr ? `<b>${t(svErr)}</b> ` : ""}${t("svHelp")}</p>`;
}
function tipText() { const x = G.tip(S, now()); return t("tips." + x.id, { n: x.n }); }

// ---------- scherm ----------
function render() {
  document.documentElement.lang = lang;
  $("lang").innerHTML = LANGS.map(l => `<button data-l="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("");
  const n = G.counts(S), any = S.log.length;
  $("head").innerHTML = !any ? `<h1>${t("title")}</h1><p class="lead">${t("empty")}</p>` :
    `<div class="big"><b class="num">${fmt(n.me)}</b><span>${fill(T[lang].tiles, { n: n.me })}<br><i>${fmt(n.me * G.CELL_KM2, 2)} km²</i></span></div>
     ${n.fr + n.br ? `<div class="bar" role="img" aria-label="${t("power")}">${["me", "fr", "br"].map(o => `<i class="c-${o}" style="flex:${n[o]} 0 0"></i>`).join("")}</div>
     <div class="legend">${["me", "fr", "br"].map(o => `<span><i class="hx c-${o}"></i>${t(o)} <b>${fmt(n[o])}</b></span>`).join("")}</div>` : ""}`;
  const last = fresh.length ? fresh : S.log.slice(0, 1);
  $("say").innerHTML = `<p>${last.length ? report(last) : t("say.start")}</p><p class="tip">${tipText()}</p>`;
  $("load").textContent = t("load"); $("formats").textContent = t("formats"); $("drop").textContent = t("drop");
  $("demo").textContent = t("demo"); $("demo").parentNode.hidden = demo || !!any;
  $("forge").innerHTML = `<h2><span class="num">${S.stones}</span> ${fill(T[lang].stones, { n: S.stones })}</h2><p class="help">${t("stonesHelp")}</p>
    <div class="row">${S.stones && n.me ? `<button class="btn dark" data-a="auto">${t("auto")}</button>` : ""}<a class="btn${S.stones ? "" : " dark"}" href="${WORKOUT_APP}">${t("workout")}</a></div>
    <form class="row" id="manual"><label class="min">${t("manual")} <input type="number" id="mins" min="1" max="300" inputmode="numeric" required> ${t("minutes")}</label><button class="btn">${t("add")}</button></form>`;
  $("logh").textContent = t("log");
  $("log").innerHTML = S.log.slice(0, 12).map(e => `<li><time>${new Date(e.at).toLocaleDateString(lang, { day: "numeric", month: "short" })}</time><span>${e.k === "act" ? `<b>${t(e.sport)}${e.dist && e.cls !== "smith" ? " " + fmt(e.dist / 1000, 1) + " km" : e.cls === "smith" && e.sec ? " " + Math.round(e.sec / 60) + " min" : ""}.</b> ` : ""}${story(e)}${e.sid ? ` <a class="sv" href="https://www.strava.com/activities/${esc(e.sid)}" target="_blank" rel="noopener">View on Strava</a>` : ""}</span></li>`).join("") || `<li style="display:block;color:var(--mute)">${t("noLog")}</li>`;
  $("rules").innerHTML = `<summary>${t("rules")}</summary><ul>${T[lang].rulesList.map(x => `<li>${x}</li>`).join("")}</ul>`;
  $("settings").innerHTML = `<summary>${t("settings")}</summary><div class="row"><button class="btn" data-a="pause">${t(S.pause ? "resume" : "pause")}</button></div><p class="help">${t("pauseHelp")}</p>
    ${demo ? "" : `<div class="row"><button class="btn" data-a="backup">${t("backup")}</button><button class="btn" data-a="restore">${t("restore")}</button></div><p class="help">${t("backupHelp")}</p>
    ${Strava.connected() ? `<div class="row"><button class="btn" data-a="svoff">${t("svOff")}</button></div>` : ""}
    <div class="row"><button class="btn" data-a="reset">${t("reset")}</button></div>`}<input type="file" id="copy" accept=".json,application/json" hidden>`;
  strava(); note(); tile(); paint();
}
function note() {
  const h = noGl ? t("nogl") : demo ? `${t("demoOn")} <button class="btn" data-a="leave">${t("demoOff")}</button>` : S.pause ? `${t("paused")} <button class="btn" data-a="pause">${t("resume")}</button>` : noBase ? t("nomap") : "";
  $("note").hidden = !h; $("note").innerHTML = h;
}
function tile() {
  const el = $("tile"); el.hidden = !sel;
  if (ready) map.getSource("sel").setData(sel ? { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [poly(sel)] } } : empty);
  if (!sel) return;
  const q = S.cells[sel]; let h, b = "", o = "";
  if (q && q.o === "me") {
    const d = Math.max(0, Math.ceil(G.daysLeft(S, sel, now()))); o = "me"; h = t("land");
    b = `<p>${t("left", { n: d })}${G.isWeak(S, sel, now()) ? ", " + t("weak") : ""}</p>${q.f ? `<p>${t("fort", { n: q.f })}</p>` : ""}` +
      (q.f >= G.FORT_MAX ? "" : S.stones ? `<div class="row"><button class="btn dark" data-a="build">${t(q.f ? "upFort" : "buildHere")}</button></div>` : `<p>${t("noStones")}</p>`);
  } else if (!known(sel)) { h = t("fog"); }
  else if (q) { o = q.o; h = t("foeland", { x: t(q.o) }); b = `<p>${t("hint")}</p>`; }
  else { h = t("free"); b = `<p>${t("hint")}</p>`; }
  el.innerHTML = `<h3>${o ? `<i class="hx c-${o}"></i>` : ""}${h}</h3>${b}<button class="x" data-a="shut" aria-label="${t("close")}">×</button>`;
}
let tt; function toast(m) { const e = $("toast"); e.textContent = m; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 5000); }
function ask(q, red) {
  return new Promise(ok => {
    const d = $("dlg"); d.innerHTML = `<h2>${q}</h2><div class="row"><button class="btn ${red ? "red" : "dark"}" value="y">${t("yes")}</button><button class="btn" value="n">${t("cancel")}</button></div>`;
    d.onclick = e => { const b = e.target.closest("button"); if (b) d.close(b.value); }; d.onclose = () => { d.onclick = d.onclose = null; ok(d.returnValue === "y"); }; d.returnValue = ""; d.showModal();
  });
}

// ---------- bestanden ----------
async function take(files) {
  const list = []; let bad = 0;
  for (const f of files) { try { list.push({ name: f.name, a: await parseFile(f.name, await f.arrayBuffer()) }); } catch { bad++; } }
  if (!list.length) return bad && toast(t("bad"));
  if (demo) leave();
  list.sort((x, y) => x.a.start - y.a.start);
  const d = $("dlg"), draw = () => {
    d.innerHTML = `<h2>${t("confirm")}</h2><p class="help">${t("confirmHelp")}</p>${bad ? `<p class="help" style="color:#b3261e;font-weight:700">${t("bad")}</p>` : ""}` + list.map((x, i) => {
      const a = x.a, dup = G.isDuplicate(S, a), meta = [a.start ? new Date(a.start).toLocaleDateString(lang, { day: "numeric", month: "long" }) : "", a.dist ? fmt(a.dist / 1000, 1) + " km" : "", a.sec ? Math.round(a.sec / 60) + " min" : ""].filter(Boolean).join(", ");
      const c = G.CLASS_OF[a.sport];
      return `<fieldset><legend>${esc(x.name)}<br><span class="help">${meta}</span></legend>${dup ? `<p class="seg" style="margin:0">${t("dup")}</p>` : a.pts.length ? `<div class="seg">${["run", "walk", "ride", "swim", "row"].map(k => `<button data-i="${i}" data-s="${k}" aria-pressed="${k === a.sport}">${t(k)}</button>`).join("")}</div>` : `<p class="help" style="clear:both">${t("nogps")}</p>`}${dup ? "" : `<p class="help"><b>${t(c)}.</b> ${t("eff" + c[0].toUpperCase() + c.slice(1))}</p>`}</fieldset>`;
    }).join("") + `<div class="row"><button class="btn dark" value="y">${t("go")}</button><button class="btn" value="n">${t("cancel")}</button></div>`;
  };
  draw();
  d.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.s) { const i = b.dataset.i, s = b.dataset.s; list[i].a.sport = s; draw(); d.querySelector(`[data-i="${i}"][data-s="${s}"]`).focus(); } else d.close(b.value); };
  d.onclose = () => { d.onclick = d.onclose = null; if (d.returnValue === "y") run(list.map(x => x.a)); }; d.returnValue = ""; d.showModal();
}
function run(acts) {
  fresh = []; const before = new Set(G.own(S, "me"));
  for (const a of acts) if (!G.isDuplicate(S, a)) fresh.unshift(G.apply(S, a, now()));
  save(); sel = null; render();
  if (!demo && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (acts.some(a => a.pts.length)) { const got = G.own(S, "me").filter(c => !before.has(c)); frame(true, got.length > 3 ? got : null); scrollTo({ top: 0, behavior: "smooth" }); }
}
/** Workout doorgegeven via een link: #workout=<start in ms>,<seconden>. Komt in dezelfde wachtrij terecht. */
function fromLink() {
  const m = /^#workout=(\d{12,14}),(\d{1,5})$/.exec(location.hash); if (!m) return;
  history.replaceState(null, "", location.pathname + location.search);
  const start = +m[1], sec = +m[2];
  if (sec < 60 || sec > 4 * 3600 || start > now() + 36e5 || start < now() - 30 * G.DAY) return;
  let l = []; try { l = JSON.parse(get(WORK)) || []; } catch {}
  if (!Array.isArray(l)) l = [];
  if (!l.some(w => w.start === start)) put(WORK, JSON.stringify([...l, { start, sec }].slice(-60)));
}
/** Verwerkt de wachtrij met workouts tot stenen. */
function fromWorkoutApp() {
  let l = []; try { l = JSON.parse(get(WORK)) || []; } catch {}
  if (!Array.isArray(l)) return [];
  const out = [];
  for (const w of l) { const a = { sport: "indoor", start: +w.start, sec: +w.sec, dist: 0, pts: [] }; if (a.start > 0 && a.sec >= 60 && !G.isDuplicate(S, a)) out.unshift(G.apply(S, a, now())); }
  return out;
}

// ---------- Strava ----------
async function pull() {
  if (svBusy || demo || S.pause || !Strava.connected()) return;
  svBusy = true; svErr = ""; strava();
  try {
    const { acts, error } = await Strava.fetchNew(new Set(real.sids || []));
    if (error) svErr = error.status === 429 ? "svLimit" : "svFail";
    svAt = now();
    const before = new Set(G.own(real, "me")), out = G.importActs(real, acts, now());
    if (out.length && !demo) { fresh = out; sel = null; save(); render(); const got = G.own(real, "me").filter(c => !before.has(c)); if (got.length > 3) frame(true, got); }
    else save();
  } catch (e) { svErr = e.status === 401 ? "svAgain" : e.status === 429 ? "svLimit" : e.status === 402 || e.status === 403 ? "svDenied" : "svFail"; }
  svBusy = false; render();
}
async function startStrava() {
  const back = await Strava.finishLogin();
  if (back === false) svErr = "svNo";
  svId = await Strava.clientId();
  // eerst Strava, dan pas de veldslagen: een loopje van vorige week moet nog kunnen verdedigen
  await pull(); sync(); render();
}

// ---------- kopie ----------
function backup() {
  const data = {}; for (const k of [KEY, WORK, "lab160.lang"]) { const v = get(k); if (v != null) data[k] = v; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "runemark", v: 1, saved: new Date().toISOString(), data })], { type: "application/json" }));
  a.download = `Runemark-kopie-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(f) {
  let j, s; try { j = JSON.parse(await f.text()); s = JSON.parse(j.data[KEY]); } catch {}
  if (!j || j.app !== "runemark" || !valid(s)) return toast(t("badBackup"));
  if (S.log.length && !await ask(t("restoreAsk"))) return;
  for (const k of [KEY, WORK]) if (typeof j.data[k] === "string" && !put(k, j.data[k])) return toast(t("full"));
  S = real = s; sel = null; fresh = G.catchUp(S, now()).reverse(); save(); render(); frame(); toast(t("restored"));
}

// ---------- voorbeeld ----------
function demoState() {
  const n = now(), s = G.newState(n - 24 * G.DAY, 11), la = 50.9307, lo = 5.3325;
  const loop = (r, y, x, k) => Array.from({ length: 161 }, (_, i) => { const a = i / 160 * 2 * Math.PI, q = r * (1 + .16 * Math.sin(3 * a + k) + .08 * Math.cos(5 * a)); return [la + y + q * Math.sin(a) / 111.3, lo + x + q * Math.cos(a) / 70.2]; });
  const go = (d, sport, pts, sec) => { const at = n - d * G.DAY; G.catchUp(s, at); G.apply(s, { sport, pts, sec, start: at, dist: pts.reduce((m, p, i) => m + (i ? meters(pts[i - 1], p) : 0), 0) }, at); };
  go(24, "run", loop(.75, 0, 0, 1), 1900); go(20, "indoor", [], 1800); G.autoBuild(s, n - 20 * G.DAY); go(17, "walk", loop(.5, .012, .016, 2), 2700);
  go(12, "ride", loop(2.6, .004, .008, 0), 3400); go(9, "run", loop(.6, -.013, .013, 3), 1700); go(4, "run", loop(.7, -.004, -.02, 4), 2000); go(1, "indoor", [], 1200);
  G.catchUp(s, n); return s;
}
function leave() { demo = false; S = real; sel = null; fresh = []; render(); frame(); }

// ---------- knoppen ----------
document.addEventListener("click", async e => {
  const l = e.target.closest("[data-l]"); if (l) { lang = l.dataset.l; put("lab160.lang", lang); return render(); }
  const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
  if (a === "leave") leave();
  if (a === "svon") svId && Strava.login(svId);
  if (a === "svget") pull();
  if (a === "svoff") { await Strava.logout(); svAt = 0; svErr = ""; render(); }
  if (a === "shut") { sel = null; tile(); }
  if (a === "build" && G.build(S, sel)) { save(); render(); }
  if (a === "auto") { const p = G.autoBuild(S, now()); save(); render(); if (p.length) { toast(t("built", { n: new Set(p).size })); } }
  if (a === "pause") { S.pause ? G.resume(S, now()) : G.pause(S, now()); fresh = []; save(); render(); pull(); }
  if (a === "backup") backup();
  if (a === "restore") $("copy").click();
  if (a === "reset" && await ask(t("resetAsk"), true)) { put(WORK, "[]"); S = real = G.newState(now()); sel = null; fresh = []; save(); render(); }
});
document.addEventListener("submit", e => {
  if (e.target.id !== "manual") return; e.preventDefault();
  run([{ sport: "indoor", start: now(), sec: $("mins").value * 60, dist: 0, pts: [] }]);
});
document.addEventListener("change", e => { const f = e.target.files; if (!f || !f.length) return; const l = [...f]; const id = e.target.id; e.target.value = ""; if (id === "file") take(l); if (id === "copy") restore(l[0]); });
$("load").onclick = () => $("file").click();
$("demo").onclick = () => { demo = true; S = demoState(); sel = null; fresh = []; render(); frame(true, Object.keys(S.cells).filter(known)); scrollTo({ top: 0 }); };
let depth = 0;
const isFile = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files");
addEventListener("dragenter", e => { if (isFile(e)) { depth++; $("drop").hidden = false; } });
addEventListener("dragleave", e => { if (isFile(e) && --depth <= 0) { depth = 0; $("drop").hidden = true; } });
addEventListener("dragover", e => { if (isFile(e)) e.preventDefault(); });
addEventListener("drop", e => { if (!isFile(e)) return; e.preventDefault(); depth = 0; $("drop").hidden = true; if (!$("dlg").open) take([...e.dataTransfer.files]); });
function sync() { fromLink(); if (demo || svBusy) return; const w = G.catchUp(S, now()).reverse(), q = fromWorkoutApp(); if (w.length || q.length) { fresh = [...q, ...w]; save(); render(); } }
document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (Strava.connected() && now() - svAt > 6e5) pull().then(sync); else sync(); });
addEventListener("hashchange", sync);
addEventListener("storage", e => { if (e.key === KEY && !demo) { real = S = load(); render(); } else if (e.key === WORK) sync(); });
render(); startStrava();
