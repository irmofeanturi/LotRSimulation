/**
 * Betten der Gewässer (bed_worker.js): eigener Hintergrund-Prozess für water_layer.js. Er schneidet Meer, Seen, Flüsse und
 * Bäche in Kacheln und baut je Kachel Schablone, Uferwände und Uferkarte.
 *
 * Eingang: { url } Gewässer als GeoJSON, danach { key } je Kachel
 * Ausgang: { ready: [Kacheln mit Ufer] }, danach { key, data, polys, strips, walls, sheets, shore }
 */

import { lngLatToData } from "./proj.js";
import { DEEP, FAR, FINE, TILE, bedDepth, bedWidth } from "./water_sites.js";

const TEXT = TILE * FINE, PAD = FAR; // Seite der Uferkarte, Rand beim Rechnen
let areas = [], courses = new Map(), strokes = new Map();
const tileKey = (x, y) => `${Math.floor(x / TILE)},${Math.floor(y / TILE)}`;

/** Ecken rund schneiden, sonst sieht man dem Ufer aus der Nähe seine Strecken an. */
const cut = (p, q) => [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]];
const roundRing = (r) => r.flatMap((p, i) => cut(p, r[(i + 1) % r.length]));
const roundLine = (l) => (l.length < 3 ? l : [l[0], ...l.slice(1).flatMap((q, i) => cut(l[i], q)), l.at(-1)]);

/** Vieleck auf ein Rechteck beschneiden. */
function clip(ring, [x0, y0, x1, y1]) {
  for (const [k, edge, sign] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
    const out = [];
    for (let i = 0, q = ring[ring.length - 1]; i < ring.length; i++) {
      const p = ring[i], a = (q[k] - edge) * sign >= 0, b = (p[k] - edge) * sign >= 0;
      if (a !== b) { const t = (edge - q[k]) / (p[k] - q[k]), m = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; m[k] = edge; out.push(m); }
      if (b) out.push(p);
      q = p;
    }
    ring = out;
    if (!ring.length) break;
  }
  return ring;
}

function load(features) {
  const near = new Set(), touch = (x, y) => { for (const i of [-PAD, 0, PAD]) for (const j of [-PAD, 0, PAD]) near.add(tileKey(x + i, y + j)); };
  for (const { properties: { kind, w, bitter }, geometry: { type, coordinates } } of features) {
    if (kind === "bitter" || bitter) continue; // das bittere Wasser von Mordor behält seine Salzkruste
    if (type === "Polygon") {
      const rings = coordinates.map((r) => roundRing(roundRing(r.map((c) => lngLatToData(...c)).slice(0, -1)))), box = [1e9, 1e9, -1e9, -1e9];
      for (const r of rings) r.forEach((p, i) => { const q = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / TILE) || 1; for (let k = 0; k < n; k++) touch(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n); box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); });
      areas.push({ rings, box, wide: kind === "sea" || kind === "lake" && Math.min(box[2] - box[0], box[3] - box[1]) > 4 * FAR });
    } else if (kind === "stream") {
      const width = bedWidth(w), deep = bedDepth(width);
      for (const line of coordinates) {
        const l = roundLine(line.map((c) => lngLatToData(...c)));
        const side = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / d) * width / 2, ((b[0] - a[0]) / d) * width / 2]; });
        for (let i = 1; i < l.length; i++) {
          const [p, q] = [l[i - 1], l[i]], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, key = tileKey(mx, my), piece = [p, q, side[i - 1], side[i], width, deep];
          if (!courses.has(key)) courses.set(key, []);
          courses.get(key).push(piece);
          near.add(key);
          for (const k of new Set([-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => tileKey(mx + a * PAD, my + b * PAD))))) { if (!strokes.has(k)) strokes.set(k, []); strokes.get(k).push(piece); }
        }
      }
    }
  }
  postMessage({ ready: [...near] });
}

/** Abstand vom Ufer auf der Kachel samt Rand, dazu offenes Meer oder nicht. */
function shoreMap(cuts, lines, [x0, y0]) {
  const n = TEXT + 2 * PAD * FINE, c = new OffscreenCanvas(n, n), g = c.getContext("2d", { willReadFrequently: true });
  g.setTransform(FINE, 0, 0, FINE, (PAD - x0) * FINE, (PAD - y0) * FINE);
  for (const { rings, wide } of [...cuts].sort((a, b) => b.wide - a.wide)) {
    g.beginPath();
    for (const r of rings) { r.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); }
    g.fillStyle = wide ? "#0000ff" : "#ff0000"; g.fill("evenodd");
  }
  g.strokeStyle = "#ff0000"; g.lineCap = "round";
  for (const [p, q, , , width] of lines) { g.lineWidth = width; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  const px = g.getImageData(0, 0, n, n).data, d = new Float32Array(n * n), far = FAR * FINE, D = Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 127 ? far : 0;
  for (let y = 1; y < n; y++) for (let x = 1, o = y * n + 1; x < n - 1; x++, o++) if (d[o]) d[o] = Math.min(d[o], d[o - 1] + 1, d[o - n] + 1, d[o - n - 1] + D, d[o - n + 1] + D);
  for (let y = n - 2; y >= 0; y--) for (let x = n - 2, o = y * n + x; x > 0; x--, o--) if (d[o]) d[o] = Math.min(d[o], d[o + 1] + 1, d[o + n] + 1, d[o + n + 1] + D, d[o + n - 1] + D);
  const m = TEXT + 2, out = new Uint8Array(m * m * 2), from = PAD * FINE - 1; // ein Bildpunkt Rand, damit benachbarte Kacheln gleich ineinander übergehen
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const o = (y + from) * n + x + from, t = (y * m + x) * 2; out[t] = (d[o] / far) * 255; out[t + 1] = px[o * 4 + 2]; }
  return { out, at: (x, y) => d[Math.max(0, Math.min(n - 1, Math.floor((y - y0 + PAD) * FINE))) * n + Math.max(0, Math.min(n - 1, Math.floor((x - x0 + PAD) * FINE)))] / FINE };
}

function build(key) {
  const [i, j] = key.split(",").map(Number), box = [i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE], over = 0.04, wide = [box[0] - PAD, box[1] - PAD, box[2] + PAD, box[3] + PAD], tight = [box[0] - over, box[1] - over, box[2] + over, box[3] + over];
  const cuts = areas.filter((a) => a.box[0] < wide[2] && a.box[2] > wide[0] && a.box[1] < wide[3] && a.box[3] > wide[1]).map((a) => ({ wide: a.wide, rings: a.rings.map((r) => clip(r, wide)).filter((r) => r.length > 2) })).filter((a) => a.rings.length);
  const { out, at } = shoreMap(cuts, strokes.get(key) ?? [], box), data = [], put = (x, y, z, w) => data.push(x, y, z, w), count = () => data.length / 4, polys = [];
  for (const a of cuts) {
    const fans = [];
    for (const r of a.rings) { const q = clip(r, tight); if (q.length < 3) continue; fans.push([count(), q.length]); for (const p of q) put(...p, 0, 0); }
    if (fans.length) polys.push(fans);
  }
  const frame = count();
  for (const [x, y] of [[0, 1], [2, 1], [2, 3], [0, 1], [2, 3], [0, 3]]) put(tight[x], tight[y], 0, 0);
  const mine = courses.get(key) ?? [], corner = ([p, , a], s) => [p[0] + a[0] * s, p[1] + a[1] * s], far_ = ([, q, , b], s) => [q[0] + b[0] * s, q[1] + b[1] * s];
  const strips = [count(), 0], strip = (z) => { for (const c of mine) { const [a, b, e, f] = [corner(c, 1), corner(c, -1), far_(c, -1), far_(c, 1)]; for (const p of [a, b, e, a, e, f]) put(...p, z ? -c[5] : 0, 0); } };
  strip(false); strips[1] = count() - strips[0];
  const sheets = [count(), 0]; strip(true); sheets[1] = count() - sheets[0];
  const walls = [count(), 0], wall = (p, q, deep, sides) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, [u, v] = [(q[1] - p[1]) / l * 0.7, (p[0] - q[0]) / l * 0.7]; if (sides.every((s) => at(x + u * s, y + v * s) > 0)) return; for (const [c, z] of [[p, 0], [q, 0], [q, 1], [p, 0], [q, 1], [p, 1]]) put(...c, -z * deep, 1 + z); }; // nur wo dahinter Land liegt, mitten im Wasser steht keine Wand
  const rim = ([x, y]) => x === wide[0] || x === wide[2] || y === wide[1] || y === wide[3], inside = (p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return x >= box[0] && x < box[2] && y >= box[1] && y < box[3]; };
  for (const a of cuts) for (const r of a.rings) r.forEach((p, k) => { const q = r[(k + 1) % r.length]; if (inside(p, q) && !(rim(p) && rim(q))) wall(p, q, DEEP, [1, -1]); });
  for (const c of mine) for (const s of [1, -1]) wall(corner(c, s), far_(c, s), c[5], [-s]);
  walls[1] = count() - walls[0];
  const buf = new Float32Array(data);
  postMessage({ key, data: buf, polys, frame, strips, sheets, walls, shore: { side: TEXT + 2, data: out } }, [buf.buffer, out.buffer]);
}

onmessage = async ({ data: { url, key } }) => {
  try {
    if (url) load((await (await fetch(url)).json()).features);
    else build(key);
  } catch (e) { postMessage({ key, error: String(e?.message || e) }); }
};
