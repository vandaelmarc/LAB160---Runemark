// Spelregels van Runemark. Puur: geen DOM, geen opslag, geen netwerk.
import { latLngToCell, cellToLatLng, cellToParent, gridDisk, polygonToCells } from "./vendor/h3.js";
import { meters } from "./parse.js";

export const RES = 10;            // vakjes van ongeveer 130 m breed
export const FOG_RES = 8;         // grovere vakjes voor de mist
export const DAY = 864e5;
export const WEAK = 14, LOST = 30; // dagen
export const FORT_DAYS = 7, FORT_MAX = 3;
export const CELL_KM2 = 0.015;
export const FOES = ["fr", "br"];
export const CLASS_OF = { run: "raid", walk: "raid", ride: "sail", swim: "sail", row: "sail", indoor: "smith", other: "smith" };

const near = c => gridDisk(c, 1).filter(x => x !== c);
const key = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export function newState(now, seed = (Math.random() * 2 ** 31) | 0) {
  return { v: 1, seed, created: now, cells: {}, seen: {}, acts: [], stones: 0, pause: null, week: weekStart(now), log: [], n: 0 };
}
export function weekStart(ms) {
  const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime();
}
const nextWeek = ms => { const d = new Date(ms); d.setDate(d.getDate() + 7); return d.getTime(); };
function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const own = (s, o) => Object.keys(s.cells).filter(c => s.cells[c].o === o);
export function counts(s) { const n = { me: 0, fr: 0, br: 0 }; for (const c in s.cells) n[s.cells[c].o]++; return n; }

// ---------- verval ----------
export function fortNear(s, c) { let f = 0; for (const x of gridDisk(c, 1)) { const q = s.cells[x]; if (q && q.o === "me" && q.f > f) f = q.f; } return f; }
/** Dagen tot dit vakje verloren gaat. */
export function daysLeft(s, c, now) {
  const at = s.pause ? s.pause.from : now;
  return LOST + fortNear(s, c) * FORT_DAYS - (at - s.cells[c].t) / DAY;
}
export const isWeak = (s, c, now) => daysLeft(s, c, now) <= LOST - WEAK;
function decay(s, now) {
  const gone = own(s, "me").filter(c => daysLeft(s, c, now) <= 0);
  for (const c of gone) delete s.cells[c];
  return gone.length;
}

// ---------- van route naar vakjes ----------
export function routeCells(pts) {
  const set = new Set();
  let prev = null;
  for (const p of pts) {
    if (!p) { prev = null; continue; }
    if (prev) {
      const d = meters(prev, p);
      if (d < 1000) { const n = Math.ceil(d / 15); for (let i = 1; i < n; i++) set.add(latLngToCell(prev[0] + (p[0] - prev[0]) * i / n, prev[1] + (p[1] - prev[1]) * i / n, RES)); }
    }
    set.add(latLngToCell(p[0], p[1], RES)); prev = p;
  }
  return set;
}
/** Vakjes die volledig door de route omsingeld zijn. */
export function enclosed(route, pts) {
  const real = pts.filter(Boolean);
  if (route.size < 6) return [];
  const wall = new Set(route), a = real[0], z = real[real.length - 1];
  if (meters(a, z) < 250) for (const c of routeCells([a, z])) wall.add(c);
  let la0 = 90, la1 = -90, lo0 = 180, lo1 = -180;
  for (const [la, lo] of real) { la0 = Math.min(la0, la); la1 = Math.max(la1, la); lo0 = Math.min(lo0, lo); lo1 = Math.max(lo1, lo); }
  const mLat = 0.004, mLng = mLat / Math.max(0.1, Math.cos(la0 * Math.PI / 180));
  la0 -= mLat; la1 += mLat; lo0 -= mLng; lo1 += mLng;
  if (meters([la0, lo0], [la1, lo0]) * meters([la0, lo0], [la0, lo1]) > 1.2e9) return []; // te groot gebied
  const box = new Set(polygonToCells([[la0, lo0], [la0, lo1], [la1, lo1], [la1, lo0]], RES));
  const out = new Set(), todo = [];
  for (const c of box) if (!wall.has(c) && near(c).some(x => !box.has(x))) { out.add(c); todo.push(c); }
  while (todo.length) for (const x of near(todo.pop())) if (box.has(x) && !wall.has(x) && !out.has(x)) { out.add(x); todo.push(x); }
  return [...box].filter(c => !out.has(c) && !route.has(c));
}
/** Losse gebieden van de speler. */
export function areas(s) {
  const left = new Set(own(s, "me")), res = [];
  for (const c of left) {
    const a = [c]; left.delete(c);
    for (let i = 0; i < a.length; i++) for (const x of near(a[i])) if (left.has(x)) { left.delete(x); a.push(x); }
    res.push(a);
  }
  return res;
}
function explore(s, cells, wide) {
  let n = 0;
  for (const p of new Set([...cells].map(c => cellToParent(c, FOG_RES)))) for (const q of gridDisk(p, wide ? 2 : 1)) if (!key(s.seen, q)) { s.seen[q] = 1; n++; }
  return n;
}

// ---------- activiteit verwerken ----------
export const stonesFor = sec => sec < 300 ? 0 : Math.min(6, Math.max(1, Math.round(sec / 600)));
export function isDuplicate(s, a) {
  return !!a.start && s.acts.some(x => Math.abs(x.start - a.start) < 90e3);
}
/** Past een activiteit toe op s en geeft een verslag terug. */
export function apply(s, a, now) {
  if (s.pause) resume(s, now);
  const cls = CLASS_OF[a.sport] || "raid";
  const r = { k: "act", at: now, sport: a.sport, cls, dist: Math.round(a.dist || 0), sec: Math.round(a.sec || 0), gain: 0, loop: 0, foe: { fr: 0, br: 0 }, fresh: 0, seen: 0, areas: 0, stones: 0 };
  if (cls === "smith") { r.stones = stonesFor(a.sec); s.stones += r.stones; }
  else {
    const route = routeCells(a.pts);
    if (cls === "raid") {
      const inside = enclosed(route, a.pts);
      const take = c => {
        const q = s.cells[c];
        if (q && q.o === "me") { q.t = Math.max(q.t, now); r.fresh++; return false; }
        if (q) r.foe[q.o]++;
        s.cells[c] = { o: "me", t: now, f: 0 }; r.gain++; return true;
      };
      route.forEach(take);
      for (const c of inside) if (take(c)) r.loop++;
      r.seen = explore(s, [...route, ...inside], false);
    } else {
      const hit = areas(s).filter(x => x.some(c => route.has(c)));
      r.areas = hit.length;
      const list = hit.length > 1 ? hit.flat() : hit.flat().filter(c => route.has(c));
      for (const c of list) { s.cells[c].t = Math.max(s.cells[c].t, now); r.fresh++; }
      r.seen = explore(s, route, true);
    }
    s.last = [...route][route.size >> 1];
  }
  s.acts.push({ start: a.start || 0, sec: r.sec, at: now, cls, sport: a.sport, gain: r.gain });
  if (s.acts.length > 600) s.acts.splice(0, s.acts.length - 600);
  if (cls === "raid") spawnMissing(s);
  return addLog(s, r);
}
function addLog(s, e) { s.log.unshift(e); if (s.log.length > 60) s.log.length = 60; return e; }

// ---------- Strava ----------
/**
 * Verwerkt opgehaalde activiteiten op het moment dat ze plaatsvonden, met de veldslagen ertussen.
 * Zo verdedigt een loopje van vorige week je land ook als je Runemark pas vandaag opent.
 */
export function importActs(s, acts, now) {
  const out = [];
  s.sids = s.sids || [];
  for (const a of [...acts].sort((x, y) => x.start - y.start)) {
    if (s.sids.includes(a.sid)) continue;
    s.sids.push(a.sid);
    if (isDuplicate(s, a)) continue;
    const at = Math.min(now, Math.max(a.start + a.sec * 1000, s.resumed || 0));
    out.push(...catchUp(s, at));
    const r = apply(s, a, at); r.sid = a.sid; s.acts[s.acts.length - 1].sid = a.sid; out.push(r);
  }
  if (s.sids.length > 400) s.sids.splice(0, s.sids.length - 400);
  out.push(...catchUp(s, now));
  s.log.sort((x, y) => y.at - x.at);
  return out.reverse();
}
/** Strava-gegevens (starttijd, duur, afstand) blijven hoogstens 7 dagen staan; het land en de stenen blijven. */
export function scrub(s, now) {
  for (const l of [s.acts, s.log]) for (const e of l) if (e.sid && now - e.at > 7 * DAY) { delete e.sid; if ("start" in e) e.start = 0; e.sec = 0; if ("dist" in e) e.dist = 0; }
}

// ---------- forten ----------
export function build(s, c) {
  const q = s.cells[c];
  if (!q || q.o !== "me" || s.stones < 1 || q.f >= FORT_MAX) return false;
  q.f++; s.stones--; return true;
}
/** Claire verdeelt de stenen: eerst grensvakjes naast een vijand, dan zwak land. */
export function autoBuild(s, now) {
  const placed = [];
  while (s.stones > 0) {
    let best = null, score = -1e9;
    for (const c of own(s, "me")) {
      if (s.cells[c].f >= FORT_MAX) continue;
      const n = near(c), foes = n.filter(x => s.cells[x] && s.cells[x].o !== "me").length, mine = n.filter(x => s.cells[x] && s.cells[x].o === "me").length;
      const v = foes * 4 + mine - fortNear(s, c) * 9 - daysLeft(s, c, now) / 10;
      if (v > score) { score = v; best = c; }
    }
    if (!best || !build(s, best)) break;
    placed.push(best);
  }
  return placed;
}

// ---------- Franken en Bretoenen ----------
const dist = (a, b) => meters(cellToLatLng(a), cellToLatLng(b));
const nearest = (c, list) => { let b = null, d = 1e12; for (const x of list) { const q = dist(c, x); if (q < d) { d = q; b = x; } } return b; };
function centre(cells) { let a = 0, b = 0; for (const c of cells) { const p = cellToLatLng(c); a += p[0]; b += p[1]; } return latLngToCell(a / cells.length, b / cells.length, RES); }
function spawnMissing(s) {
  const me = own(s, "me"); if (!me.length) return;
  for (const o of FOES) {
    if (own(s, o).length) continue;
    const r = rng(s.seed + 977 * ++s.n), rival = own(s, o === "fr" ? "br" : "fr");
    // hoofdstad net buiten het eigen gebied; de tweede stam komt in de buurt van de eerste
    const base = s.last && s.cells[s.last] ? s.last : me[0], [la, lo] = cellToLatLng(base);
    const cl = areas(s).find(a => a.includes(base)) || me;
    const reach = Math.max(...cl.map(c => dist(base, c)));
    let ang = r() * 2 * Math.PI;
    if (rival.length) { const q = cellToLatLng(centre(rival)); ang = Math.atan2(q[0] - la, (q[1] - lo) * Math.cos(la * Math.PI / 180)) + (r() < .5 ? -1 : 1) * 0.9; }
    let seat = null;
    for (let i = 0; i < 40 && !seat; i++) {
      const R = (reach + 900 + i * 120) / 111320;
      const c = latLngToCell(la + R * Math.sin(ang), lo + R * Math.cos(ang) / Math.cos(la * Math.PI / 180), RES);
      if (!gridDisk(c, 2).some(x => s.cells[x])) seat = c;
    }
    if (!seat) continue;
    s.cells[seat] = { o, t: 0, f: 0 };
    for (let i = 1; i < 24; i++) grow(s, o, r, seat);
  }
}
function frontier(s, o) { const f = new Set(); for (const c of own(s, o)) for (const x of near(c)) if (!s.cells[x]) f.add(x); return [...f]; }
function grow(s, o, r, target) {
  let best = null, v = 1e12;
  for (const c of frontier(s, o)) {
    const mates = near(c).filter(x => s.cells[x] && s.cells[x].o === o).length;
    const q = (target ? dist(c, target) : 0) - mates * 220 + r() * 160;
    if (q < v) { v = q; best = c; }
  }
  if (best) s.cells[best] = { o, t: 0, f: 0 };
  return best;
}
/** Gemiddeld aantal veroverde vakjes per week over de laatste vier weken. */
export const form = (s, now) => s.acts.filter(a => now - a.at < 28 * DAY && a.at <= now).reduce((n, a) => n + a.gain, 0) / 4;

function battle(s, now, r, rep) {
  const moves = Math.max(2, Math.min(40, Math.round(form(s, now) * 0.3)));
  const start = r() < .5 ? 0 : 1;
  for (let i = 0; i < moves * 2; i++) {
    const n = counts(s), share = n.fr / (n.fr + n.br || 1);
    // evenwicht: wie te klein wordt, krijgt de beurten; zo overheerst geen van beide
    const o = share < .44 ? "fr" : share > .56 ? "br" : FOES[(i + start) % 2], riv = o === "fr" ? "br" : "fr";
    if (!n[o]) continue;
    const mine = own(s, o), dice = r();
    const goal = dice < .4 ? "me" : dice < .8 ? riv : null;
    if (goal && n[goal]) {
      const edge = [...new Set(mine.flatMap(near))].filter(c => s.cells[c] && s.cells[c].o === goal);
      if (edge.length) {
        if (goal === "me") {
          // zwakke vakjes vallen eerst
          edge.sort((a, b) => daysLeft(s, a, now) - daysLeft(s, b, now));
          const c = edge[Math.floor(r() * r() * edge.length)];
          const f = gridDisk(c, 1).filter(x => s.cells[x] && s.cells[x].o === "me" && s.cells[x].f > 0).sort((a, b) => (b === c) - (a === c))[0];
          if (f) { s.cells[f].f--; rep.held++; } else { s.cells[c] = { o, t: 0, f: 0 }; rep.lost[o]++; }
          continue;
        }
        if (n[o] < (n[o] + n[riv]) * 0.54) { s.cells[edge[Math.floor(r() * edge.length)]] = { o, t: 0, f: 0 }; rep.feud[o]++; continue; }
      }
    }
    const tgt = goal && n[goal] ? nearest(mine[0], own(s, goal)) : null;
    const got = grow(s, o, r, tgt);
    // boven de maximale grootte verschuift het gebied in plaats van te groeien
    if (got && n[o] >= Math.max(45, Math.min(n.me * 0.9, 1500))) {
      const from = tgt || got; let far = null, d = -1;
      for (const c of mine) { const q = dist(c, from); if (q > d) { d = q; far = c; } }
      if (far) delete s.cells[far];
    }
  }
}

/** Speelt alle voorbije weken af. Geeft de nieuwe weekverslagen terug. */
export function catchUp(s, now) {
  if (s.pause) return [];
  const out = [];
  let guard = 0;
  while (nextWeek(s.week) <= now) {
    s.week = nextWeek(s.week);
    if (++guard > 8) { s.week = weekStart(now); break; }
    const had = counts(s);
    const rep = { k: "week", at: s.week, lost: { fr: 0, br: 0 }, feud: { fr: 0, br: 0 }, held: 0, faded: decay(s, s.week) };
    if (had.me || had.fr || had.br) {
      spawnMissing(s);
      battle(s, s.week, rng(s.seed + Math.round(s.week / DAY) * 31), rep);
      out.push(addLog(s, rep));
    }
  }
  const faded = decay(s, now);
  if (faded) out.push(addLog(s, { k: "fade", at: now, faded }));
  return out;
}
export function pause(s, now) { if (!s.pause) s.pause = { from: now }; }
export function resume(s, now) {
  if (!s.pause) return;
  const d = Math.max(0, now - s.pause.from);
  for (const c of own(s, "me")) s.cells[c].t += d;
  s.pause = null; s.week = weekStart(now); s.resumed = now;
}

// ---------- mentor ----------
/** Kiest de tip die er nu het meest toe doet. */
export function tip(s, now) {
  const me = own(s, "me"), week = s.acts.filter(a => now - a.at < 7 * DAY);
  if (s.pause) return { id: "pause" };
  if (!me.length && !s.acts.some(a => a.cls === "raid")) return { id: "start" };
  if (week.length >= 6) return { id: "rest" };
  if (!me.length) return { id: "again" };
  const soon = me.filter(c => daysLeft(s, c, now) <= 7).length;
  if (soon) return { id: "soon", n: soon };
  if (s.stones) return { id: "stones", n: s.stones };
  const edge = me.filter(c => !fortNear(s, c) && near(c).some(x => s.cells[x] && s.cells[x].o !== "me")).length;
  if (edge) return { id: "edge", n: edge };
  const last = s.log.find(e => e.k === "act" && e.cls === "raid");
  if (last && !last.loop) return { id: "loop" };
  if (!week.some(a => a.cls === "smith")) return { id: "smith" };
  if (areas(s).length > 1) return { id: "sail", n: areas(s).length };
  return { id: "easy" };
}
