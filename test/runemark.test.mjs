// node --test test/runemark.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { buildFit } from "./workout-fit.mjs";
import * as G from "../public/game.js";
import { parseFile, parseFit, parseGpx } from "../public/parse.js";

const NOW = new Date(2026, 11, 23, 12).getTime(), LA = 50.93, LO = 5.338;
const ring = (km, dla = 0, dlo = 0, n = 200) => { const r = km / 111.32; return Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * Math.PI; return [LA + dla + r * Math.sin(a), LO + dlo + r * Math.cos(a) / Math.cos(LA * Math.PI / 180)]; }); };
const line = (km, n = 100) => Array.from({ length: n + 1 }, (_, i) => [LA, LO + i / n * km / 70]);
const act = (pts, sport = "run", o = {}) => ({ sport, pts, dist: 5000, sec: 1800, start: 0, ...o });

test("lus vult het binnengebied, lijn niet", () => {
  const s = G.newState(NOW, 1), r = G.apply(s, act(ring(0.8)), NOW);
  assert.ok(r.loop > 60 && r.gain > r.loop, JSON.stringify(r));
  assert.ok(Math.abs(r.gain * G.CELL_KM2 - 2.4) < .6, "oppervlakte ~2 km2 + rand: " + r.gain * G.CELL_KM2);
  const t = G.newState(NOW, 1), q = G.apply(t, act(line(3)), NOW);
  assert.equal(q.loop, 0); assert.ok(q.gain >= 20 && q.gain <= 32, q.gain);
});
test("bijna gesloten lus telt, open boog niet", () => {
  assert.ok(G.apply(G.newState(NOW, 1), act(ring(0.8).slice(0, 195)), NOW).loop > 50);
  assert.equal(G.apply(G.newState(NOW, 1), act(ring(0.8).slice(0, 130)), NOW).loop, 0);
});
test("verval na 30 dagen, fort geeft 7 dagen extra", () => {
  const s = G.newState(NOW, 1); G.apply(s, act(line(1)), NOW);
  const c = G.own(s, "me")[0]; s.stones = 1; assert.ok(G.build(s, c)); assert.equal(s.stones, 0);
  assert.equal(Math.round(G.daysLeft(s, c, NOW)), 37);
  for (const x of G.FOES) for (const k of G.own(s, x)) delete s.cells[k];
  const z = structuredClone(s); z.week = NOW + 31 * G.DAY; // geen veldslagen
  G.catchUp(z, NOW + 31 * G.DAY); assert.ok(z.cells[c]); assert.ok(G.counts(z).me < G.counts(s).me);
});
test("pauze bevriest verval en aanvallen", () => {
  const s = G.newState(NOW, 1); G.apply(s, act(ring(0.8)), NOW); const n = G.counts(s);
  G.pause(s, NOW); G.catchUp(s, NOW + 60 * G.DAY); assert.deepEqual(G.counts(s), n);
  G.resume(s, NOW + 60 * G.DAY); G.catchUp(s, NOW + 60 * G.DAY + 1000); assert.deepEqual(G.counts(s), n);
});
test("fietsrit verbindt gebieden maar verovert niet", () => {
  const s = G.newState(NOW, 1); G.apply(s, act(ring(0.3)), NOW); G.apply(s, act(ring(0.3, 0, 0.05)), NOW);
  const n = G.counts(s).me, later = NOW + 5 * G.DAY, r = G.apply(s, act(line(3.6), "ride"), later);
  assert.equal(r.areas, 2); assert.equal(G.counts(s).me, n); assert.equal(r.gain, 0); assert.ok(r.seen > 0);
  assert.ok(G.own(s, "me").every(c => s.cells[c].t === later));
});
test("twee jaar oorlog: Franken en Bretoenen vechten, geen van beide domineert", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const s = G.newState(NOW, seed); let feud = 0, lost = 0, lo = 1, hi = 0;
    for (let w = 0; w < 104; w++) {
      const t = NOW + w * 7 * G.DAY;
      for (const e of G.catchUp(s, t)) if (e.k === "week") { feud += e.feud.fr + e.feud.br; lost += e.lost.fr + e.lost.br; }
      { const n = G.counts(s), q = n.fr / (n.fr + n.br); if (w > 3) { lo = Math.min(lo, q); hi = Math.max(hi, q); } } // stand na elke veldslag
      if (w % 8 < 6) G.apply(s, act(ring(0.5 + (w % 3) * .3, (w % 4) * .008, (w % 5) * .01)), t); // soms twee weken niets
    }
    const n = G.counts(s); console.log(seed, n, { feud, lost }, "aandeel Franken", lo.toFixed(2), hi.toFixed(2));
    assert.ok(feud > 20 && lost > 20); assert.ok(lo > .34 && hi < .66, lo + "-" + hi); assert.ok(n.me > 60 && n.fr > 0 && n.br > 0);
  }
});
test("beginner met één loopje wordt niet verpletterd", () => {
  const s = G.newState(NOW, 5); const g = G.apply(s, act(line(3)), NOW).gain;
  G.catchUp(s, NOW + 21 * G.DAY); assert.ok(G.counts(s).me > g * .4, G.counts(s).me + "/" + g);
});
test("smid, dubbels en automatisch bouwen", () => {
  assert.deepEqual([100, 300, 1200, 9000].map(G.stonesFor), [0, 1, 2, 6]);
  const s = G.newState(NOW, 1); G.apply(s, act(ring(0.5)), NOW);
  const w = act([], "indoor", { sec: 1800, start: NOW }); G.apply(s, w, NOW);
  assert.ok(G.isDuplicate(s, { ...w, start: NOW + 5000 })); assert.equal(s.stones, 3); assert.equal(G.autoBuild(s, NOW).length, 3); assert.equal(s.stones, 0);
});
test("GPX", async () => {
  const x = `<?xml version="1.0"?><gpx version="1.1"><trk><name>x</name><type>running</type><trkseg>${line(2).map((p, i) => `<trkpt lat="${p[0]}" lon="${p[1]}"><ele>3</ele><time>${new Date(NOW + i * 7000).toISOString()}</time></trkpt>`).join("")}</trkseg></trk></gpx>`;
  const a = parseGpx(x); assert.equal(a.sport, "run"); assert.equal(a.start, NOW); assert.equal(a.sec, 700); assert.ok(Math.abs(a.dist - 2000) < 30);
  const gz = await new Response(new Blob([x]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  assert.equal((await parseFile("a.gpx.gz", gz)).pts.length, 101);
  await assert.rejects(parseFile("a.txt", new TextEncoder().encode("hallo").buffer));
});
test("FIT van de workout-app wordt smidswerk", () => {
  const a = parseFit(buildFit({ startMs: NOW, timer: 1200, laps: [{ startMs: NOW, dur: 40 }], records: [{ ms: NOW, hr: 120 }, { ms: NOW + 1000, hr: null }], avgHr: 120, maxHr: 130 }));
  assert.equal(a.sport, "indoor"); assert.equal(a.sec, 1200); assert.equal(a.start, NOW);
});
test("tip na enkel binnentraining is een startip, niet 'je land is weg'", () => {
  const s = G.newState(NOW, 1); G.apply(s, act([], "indoor"), NOW); assert.equal(G.tip(s, NOW).id, "start");
  G.apply(s, act(line(1)), NOW); s.cells = {}; assert.equal(G.tip(s, NOW).id, "again");
});
test("Strava: sport bepalen, virtueel is binnen", async () => {
  const { sportOf } = await import("../public/strava.js"); const f = (type, gps = true, trainer = false) => sportOf({ type, gps, trainer });
  assert.deepEqual([f("TrailRun"), f("Hike"), f("GravelRide"), f("VirtualRide"), f("Run", true, true), f("WeightTraining", false), f("Swim", false), f("Swim"), f("Soccer")], ["run", "walk", "ride", "indoor", "indoor", "indoor", "indoor", "swim", "other"]);
});
test("Strava-import: op eigen datum, één keer, en oude gegevens worden gewist", () => {
  const s = G.newState(NOW, 3), d = n => NOW - n * G.DAY;
  const acts = [{ ...act(ring(0.8)), start: d(2), sid: "3" }, { ...act(ring(0.5)), start: d(20), sid: "1" }, { ...act([], "indoor"), start: d(9), sid: "2" }];
  const out = G.importActs(s, acts, NOW); assert.equal(out.filter(e => e.k === "act").length, 3); assert.equal(s.stones, 3);
  const n = G.counts(s).me; assert.equal(G.importActs(s, acts, NOW).filter(e => e.k === "act").length, 0); assert.equal(G.counts(s).me, n);
  assert.ok(Math.max(...G.own(s, "me").map(c => s.cells[c].t)) < NOW - G.DAY);
  G.scrub(s, NOW); assert.equal(s.acts.filter(a => a.start).length, 1); assert.deepEqual(s.sids, ["1", "2", "3"]);
  assert.ok(G.isDuplicate(s, { start: d(2) + 4000, sec: 1700 }));
});
test("een loopje van vorige week verdedigt nog voor de veldslag", () => {
  const s = G.newState(NOW, 3); G.importActs(s, [{ ...act(ring(0.6)), start: NOW - 1e7, sid: "a" }], NOW);
  const later = NOW + 34 * G.DAY, keep = structuredClone(s); G.catchUp(keep, later); assert.equal(G.counts(keep).me, 0);
  G.importActs(s, [{ ...act(ring(0.6)), start: NOW + 25 * G.DAY, sid: "b" }], later); assert.ok(G.counts(s).me > 30);
});
