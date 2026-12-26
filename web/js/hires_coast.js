/**
 * Küste (hires_coast.js): prüft gegen die gezeichnete Uferlinie statt gegen das grobe Bodenraster.
 *   waterMask    liegt ein Punkt im Wasser? Ein Bit je Daten-Pixel, gefüllt aus den Flächen der Karte
 *   openMouths   öffnet die Uferlinie, wo ein Bach mündet, und führt sie als Trichter an den Bach heran
 *   moorAt       legt eine Kaimauer an die Uferlinie
 *   ashore       rückt Bäume, Büsche und Häuser, deren Fuß im Wasser stünde, an Land
 */

import { dataToLngLat, lngLatToData, DATA_H, DATA_W } from "./proj.js";

const WATER = new Set(["sea", "lake", "river_body", "bitter"]);

export function waterMask(features) {
  const W = DATA_W, H = DATA_H, bits = new Uint8Array((W * H) >> 3);
  for (const { properties: { kind }, geometry } of features) {
    if (!WATER.has(kind)) continue;
    const rows = new Map(); // Zeile -> Schnittpunkte mit dem Umriss, gerade und ungerade Abschnitte wechseln sich ab
    for (const ring of geometry.coordinates) {
      let [ax, ay] = lngLatToData(...ring[0]);
      for (let i = 1; i < ring.length; i++) {
        const [bx, by] = lngLatToData(...ring[i]), lo = Math.max(0, Math.ceil(Math.min(ay, by) - 0.5)), hi = Math.min(H - 1, Math.ceil(Math.max(ay, by) - 0.5) - 1);
        for (let y = lo; y <= hi; y++) { let r = rows.get(y); if (!r) rows.set(y, r = []); r.push(ax + ((bx - ax) * (y + 0.5 - ay)) / (by - ay)); }
        ax = bx; ay = by;
      }
    }
    for (const [y, xs] of rows) {
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const end = Math.min(W, Math.ceil(xs[i + 1] - 0.5));
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < end; x++) {
          const k = y * W + x;
          if (!(k & 7) && x + 8 <= end) { bits[k >> 3] = 255; x += 7; } else bits[k >> 3] |= 1 << (k & 7);
        }
      }
    }
  }
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= W || j >= H) return true; const k = j * W + i; return ((bits[k >> 3] >> (k & 7)) & 1) === 1; };
}

// ---------------------------------------------------------------------------------------------- Mündungen
/** Halbe Breite eines Bachs in Daten-Pixeln, passend zu streamWidth in map_styles.js. */
const halfWidth = (w) => (0.5 + 1.6 * w) / 10;

function findMouths(features, wet) {
  const out = [];
  for (const { properties: { kind, w = 1, bitter }, geometry } of features) {
    if (kind !== "stream" || bitter) continue;
    for (const line of geometry.coordinates) {
      const pts = line.map((c) => lngLatToData(...c));
      for (let i = 1; i < pts.length; i++) {
        const sea = wet(...pts[i]);
        if (sea === wet(...pts[i - 1])) continue;
        let [a, b] = sea ? [pts[i - 1], pts[i]] : [pts[i], pts[i - 1]]; // a an Land, b im Wasser
        for (let k = 0; k < 7; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (wet(...m)) b = m; else a = m; }
        if (out.some((q) => Math.hypot(q.x - b[0], q.y - b[1]) < 5)) continue;
        const half = halfWidth(w), inland = sea ? pts.slice(0, i).reverse() : pts.slice(i);
        out.push({ x: b[0], y: b[1], half, r: half * 1.7 + 0.7, inland, cuts: [], end: pts.length });
      }
    }
  }
  return out;
}

/** Punkt und Richtung in Entfernung d landeinwärts. Kurze Stücke werden geradeaus verlängert. */
function along({ x, y, inland }, d) {
  let a = [x, y], left = d, dir = null;
  for (const b of inland) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (l >= left) return { at: [a[0] + dir[0] * left, a[1] + dir[1] * left], dir };
    left -= l; a = b;
  }
  return dir && { at: a, dir, short: left };
}

export function openMouths(features, wet) {
  const mouths = findMouths(features, wet), cells = new Map(), cell = (x, y) => Math.floor(x / 16) * 4096 + Math.floor(y / 16);
  for (const m of mouths) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = cell(m.x + i * 16, m.y + j * 16); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(m); }
  /** Reststück zwischen zwei Mündungen: zu kurz für ein Ufer, sähe aus wie ein loser Strich im Wasser. */
  const short = (run) => { let l = 0; for (let i = 1; i < run.length; i++) { const [a, b] = [lngLatToData(...run[i - 1]), lngLatToData(...run[i])]; l += Math.hypot(b[0] - a[0], b[1] - a[1]); } return l < 7; };
  const geo = (pts) => pts.map((q) => dataToLngLat(...q));
  const out = features.map((f) => {
    if (f.properties.kind !== "shore") return f;
    const lines = [];
    for (const line of f.geometry.coordinates) {
      let run = [], prev = null, cut = false;
      let from = false; // begann das Stück an einer Mündung?
      const close = (to) => { if (run.length > 1 && !(from && to && short(run))) lines.push(run); run = []; };
      for (const c of line) {
        const q = lngLatToData(...c), hits = prev ? (cells.get(cell(...q)) ?? cells.get(cell(...prev)) ?? []) : [];
        if (!prev) { cut = (cells.get(cell(...q)) ?? []).some((m) => Math.hypot(q[0] - m.x, q[1] - m.y) < m.r); if (!cut) run.push(c); prev = q; continue; }
        const dx = q[0] - prev[0], dy = q[1] - prev[1], A = dx * dx + dy * dy || 1e-9, cross = [];
        for (const m of hits) { // Schnittpunkte der Strecke mit dem Kreis der Mündung
          const ex = prev[0] - m.x, ey = prev[1] - m.y, B = ex * dx + ey * dy, D = B * B - A * (ex * ex + ey * ey - m.r * m.r);
          if (D <= 0) continue;
          for (const t of [(-B - Math.sqrt(D)) / A, (-B + Math.sqrt(D)) / A]) if (t > 0 && t < 1) cross.push([t, m]);
        }
        for (const [t, m] of cross.sort((a, b) => a[0] - b[0])) {
          const p = [prev[0] + dx * t, prev[1] + dy * t], g = dataToLngLat(...p);
          m.cuts.push({ p, props: f.properties });
          if (cut) { run = [g]; from = true; } else { run.push(g); close(true); }
          cut = !cut;
        }
        if (!cut) run.push(c);
        prev = q;
      }
      close();
    }
    return { ...f, geometry: { ...f.geometry, coordinates: lines } };
  });
  for (const m of mouths) {
    const deep = along(m, m.r * 1.6 + 1.2);
    if (!deep || m.cuts.length < 2) continue;
    const { at: [ex, ey], dir: [ux, uy] } = deep, [vx, vy] = [m.x - ex, m.y - ey], l = Math.hypot(vx, vy) || 1, nx = -vy / l, ny = vx / l;
    const side = (c) => (c.p[0] - m.x) * nx + (c.p[1] - m.y) * ny, sorted = m.cuts.sort((a, b) => side(a) - side(b)), ends = [sorted[0], sorted.at(-1)];
    if (side(ends[0]) >= 0 || side(ends[1]) <= 0) continue;
    // Vom Schnittpunkt mit der Küste in einem Bogen an den Rand des Bachs
    const banks = ends.map(({ p }, i) => {
      const s = i ? 1 : -1, tip = [ex + -uy * -s * m.half * 0.9, ey + ux * -s * m.half * 0.9], knee = [ex + (m.x - ex) * 0.6 + nx * s * m.half * 1.1, ey + (m.y - ey) * 0.6 + ny * s * m.half * 1.1];
      return Array.from({ length: 9 }, (_, k) => { const t = k / 8, u = 1 - t; return [u * u * p[0] + 2 * u * t * knee[0] + t * t * tip[0], u * u * p[1] + 2 * u * t * knee[1] + t * t * tip[1]]; });
    });
    const sea = [m.x + (vx / l) * m.r * 0.8, m.y + (vy / l) * m.r * 0.8], ring = [...banks[0], ...banks[1].slice().reverse(), sea];
    out.push({ type: "Feature", properties: { kind: "mouth" }, geometry: { type: "Polygon", coordinates: [geo([...ring, ring[0]])] } });
    banks.forEach((b, i) => {
      const s = i ? 1 : -1, [px, py] = b[4];
      if (wet(px + nx * s * 1.3, py + ny * s * 1.3)) return; // außen ist auch Wasser: kein Ufer
      out.push({ type: "Feature", properties: ends[i].props, geometry: { type: "MultiLineString", coordinates: [geo(i ? b.slice().reverse() : b)] } });
    });
  }
  return { features: out, count: mouths.length };
}

// ---------------------------------------------------------------------------------------------- Füße an Land
const STEPS = Array.from({ length: 11 }, (_, i) => 1.5 + i * 1.5), TURNS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);

/** Versatz, mit dem ein Kai der halben Breite w am Ufer liegt: Kante bei y + deck trocken, bei y + face Wasser. null: kein Platz. */
export function moorAt(wet, x, y, w, deck, face) {
  const at = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  let best = null, score = 0;
  for (let dy = -14; dy <= 14; dy++) for (let dx = -18; dx <= 18; dx += 1.5) {
    if (at.some((k) => wet(x + dx + k * w, y + dy + deck - 5)) || at.filter((k) => wet(x + dx + k * w, y + dy + deck)).length > 2) continue;
    const s = at.filter((k) => wet(x + dx + k * w, y + dy + face) && wet(x + dx + k * w, y + dy + face + 3)).length * 6 - Math.hypot(dx, dy) - at.filter((k) => wet(x + dx + k * w, y + dy + deck)).length * 5;
    if (s > score && at.filter((k) => wet(x + dx + k * w, y + dy + face)).length >= 5) { score = s; best = [dx, dy]; }
  }
  return best;
}

/** Kleinster Versatz [dx, dy], mit dem der Fuß (Mitte x, y, halbe Breite w) trocken steht. null: kein Platz in der Nähe. */
export function ashore(wet, x, y, w) {
  const dry = (dx, dy) => ![-1, -0.5, 0, 0.5, 1].some((k) => wet(x + dx + k * w, y + dy)) && !wet(x + dx, y + dy + 0.8) && !wet(x + dx, y + dy - 0.8);
  if (dry(0, 0)) return [0, 0];
  for (const d of STEPS) for (const a of TURNS) { const dx = Math.cos(a) * d, dy = Math.sin(a) * d; if (dry(dx, dy)) return [dx, dy]; }
  return null;
}
