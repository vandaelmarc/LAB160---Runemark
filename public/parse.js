// Leest GPX- en FIT-bestanden (ook .gz). Alles gebeurt in de browser.
// Resultaat: {start (ms), sec, dist (m), sport, pts:[[lat,lng]|null,...]}; null = onderbreking in het spoor.
const R = 6371000, rad = Math.PI / 180;
export function meters(a, b) {
  const dl = (b[0] - a[0]) * rad, dn = (b[1] - a[1]) * rad;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
const length = pts => pts.reduce((s, p, i) => s + (i && p && pts[i - 1] ? meters(pts[i - 1], p) : 0), 0);

export async function parseFile(name, buf) {
  let b = new Uint8Array(buf);
  if (b[0] === 0x1f && b[1] === 0x8b) {
    const s = new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"));
    b = new Uint8Array(await new Response(s).arrayBuffer());
  }
  if (b.length > 12 && String.fromCharCode(b[8], b[9], b[10], b[11]) === ".FIT") return parseFit(b);
  const txt = new TextDecoder().decode(b);
  if (/<gpx[\s>]/i.test(txt)) return parseGpx(txt);
  throw new Error("format");
}

// ---------- GPX ----------
export function parseGpx(txt) {
  const pts = [], times = [];
  const segs = txt.match(/<trkseg[\s>][\s\S]*?<\/trkseg>/g) || (/<rtept/.test(txt) ? [txt] : []);
  for (const s of segs) {
    if (pts.length) pts.push(null);
    const re = /<(trkpt|rtept)\b([^>]*?)(\/>|>([\s\S]*?)<\/\1>)/g;
    let m;
    while ((m = re.exec(s))) {
      const la = /\blat\s*=\s*["']([^"']+)/.exec(m[2]), lo = /\blon\s*=\s*["']([^"']+)/.exec(m[2]);
      if (!la || !lo) continue;
      const p = [+la[1], +lo[1]];
      if (!valid(p)) continue;
      pts.push(p);
      const t = /<time>([^<]+)</.exec(m[4] || "");
      if (t) { const ms = Date.parse(t[1].trim()); if (ms) times.push(ms); }
    }
  }
  if (pts.filter(Boolean).length < 2) throw new Error("empty");
  const type = (/<trk>[\s\S]*?<type>([^<]+)<\/type>/.exec(txt) || [])[1] || "";
  const start = times.length ? times[0] : 0, sec = times.length ? (times[times.length - 1] - start) / 1000 : 0;
  const dist = length(pts);
  return { start, sec, dist, pts, sport: gpxSport(type) || guess(dist, sec) };
}
const valid = p => Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 && (p[0] || p[1]);
function gpxSport(t) {
  t = t.toLowerCase();
  if (/run|jog|trail|^9$/.test(t)) return "run";
  if (/walk|hik|wander|^10$|^4$/.test(t)) return "walk";
  if (/cycl|bik|ride|^1$/.test(t)) return "ride";
  if (/swim/.test(t)) return "swim";
  if (/row|kayak|canoe|paddl/.test(t)) return "row";
  return "";
}
function guess(dist, sec) {
  const v = sec ? dist / sec : 0; // m/s
  return v > 5 ? "ride" : v > 1.9 ? "run" : v ? "walk" : "run";
}

// ---------- FIT ----------
const EPOCH = 631065600;
export function parseFit(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const defs = {}, pts = [];
  let p = b[0], ts = 0, first = 0, last = 0, recDist = 0, ses = null;
  const end = Math.min(b.length, b[0] + v.getUint32(4, true));
  const read = (o, size, type, le) => {
    const t = type & 31;
    if (t === 6 || t === 12) { if (size < 4) return null; const x = v.getUint32(o, le); return x === 0xffffffff ? null : x; }
    if (t === 5) { if (size < 4) return null; const x = v.getInt32(o, le); return x === 0x7fffffff ? null : x; }
    if (t === 4 || t === 11) { if (size < 2) return null; const x = v.getUint16(o, le); return x === 0xffff ? null : x; }
    if (t === 0 || t === 2 || t === 10 || t === 13) return b[o] === 255 ? null : b[o];
    return null;
  };
  while (p < end) {
    const h = b[p++];
    let loc = h & 15, comp = false;
    if (h & 128) { loc = (h >> 5) & 3; comp = true; const o = h & 31; ts += (o - (ts & 31) + 32) & 31; }
    else if (h & 64) {
      const le = b[p + 1] === 0, num = v.getUint16(p + 2, le), n = b[p + 4], f = [];
      p += 5;
      for (let i = 0; i < n; i++, p += 3) f.push([b[p], b[p + 1], b[p + 2]]);
      let dev = 0;
      if (h & 32) { const k = b[p++]; for (let i = 0; i < k; i++, p += 3) dev += b[p + 1]; }
      defs[loc] = { le, num, f, dev };
      continue;
    }
    const d = defs[loc];
    if (!d) throw new Error("format");
    const m = {};
    for (const [n, size, type] of d.f) { if (p + size > b.length) throw new Error("format"); m[n] = read(p, size, type, d.le); p += size; }
    p += d.dev;
    if (m[253] != null) ts = m[253]; else if (comp) m[253] = ts;
    if (d.num === 20) {
      if (!first) first = ts; last = ts;
      if (m[5] != null) recDist = m[5] / 100;
      if (m[0] != null && m[1] != null) { const q = [m[0] * 180 / 2 ** 31, m[1] * 180 / 2 ** 31]; if (valid(q)) pts.push(q); }
    } else if (d.num === 18 && !ses) ses = m;
  }
  if (!ses && !first) throw new Error("empty");
  const start = ((ses && ses[2]) || first) + EPOCH;
  const sec = ses && (ses[8] || ses[7]) ? (ses[8] || ses[7]) / 1000 : last - first;
  const gps = pts.length >= 2;
  const dist = (ses && ses[9] ? ses[9] / 100 : 0) || recDist || length(pts);
  const map = { 1: "run", 2: "ride", 21: "ride", 5: "swim", 11: "walk", 17: "walk", 15: "row", 19: "row", 37: "row", 41: "row" };
  const sport = !gps ? "indoor" : (ses && map[ses[5]]) || guess(dist, sec);
  return { start: start * 1000, sec, dist, pts: gps ? pts : [], sport };
}
