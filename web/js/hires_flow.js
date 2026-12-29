/**
 * Wasser im Gelände (hires_flow.js): Die Karte kennt Bäche nur als Linien am Boden. Hier bekommen sie ihre Höhe aus
 * gebirge.bin und rücken mit dem Gelände nach oben. Wo das Bett eine Stufe hat, steht ein Wasserfall.
 *
 * Alles rechnet mit (x, y, Höhe) und legt die Ansicht erst in `onSheet` fest. Für eine andere Blickrichtung muss nur
 * diese Funktion anders rechnen, die Bäche selbst bleiben gleich.
 */

import { TONE as T, blob, fx, hashXY, mulberry32 } from "./hires_art.js";
import { dataToLngLat, lngLatToData } from "./proj.js";
import { turn } from "./view_dir.js";

/** Ein Punkt rückt um seine Höhe dorthin, wo auf dem Bildschirm oben ist. dir: view_dir.js, ohne Angabe von Süden. */
export const onSheet = (x, y, h, dir = SOUTH) => [x + h * dir[1], y - h * dir[0]];
const SOUTH = [1, 0];

const STEP = 1.2, DROP = 1.1; // Abstand der Stützpunkte, ab dieser Höhe zählt eine Stufe als Wasserfall
const HAZE = fx({ soft: true, a: 0.5 }), VEIL = fx({ a: 0.85 });

/** Dicht gesetzte Punkte [x, y, Höhe] eines Laufs, ohne das Zittern des groben Höhenrasters. */
function profile(line, lift) {
  const out = [];
  let [ax, ay] = lngLatToData(...line[0]);
  out.push([ax, ay, lift(ax, ay)]);
  for (let i = 1; i < line.length; i++) {
    const [bx, by] = lngLatToData(...line[i]), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP));
    for (let k = 1; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n; out.push([x, y, lift(x, y)]); }
    ax = bx; ay = by;
  }
  return out.map((p, i) => [p[0], p[1], i && i < out.length - 1 ? (out[i - 1][2] + 2 * p[2] + out[i + 1][2]) / 4 : p[2]]);
}

/** Bäche im Gebirge auf ihre Höhe gebracht, dazu die Wasserfälle [{ x, y, up, dx, w }], (x, y) am Fuß. */
export function flowing(features, lift, dir = SOUTH) {
  const falls = [];
  const lifted = features.map((f) => {
    if (f.properties.kind !== "stream") return f;
    const coordinates = f.geometry.coordinates.map((line) => {
      if (!line.some((c) => lift(...lngLatToData(...c)) > 0.1)) return line;
      const pts = profile(line, lift);
      for (let i = 0; i + 3 < pts.length; i++) {
        const a = pts[i], b = pts[i + 3], [top, foot] = a[2] > b[2] ? [a, b] : [b, a], up = top[2] - foot[2];
        const [tx, ty] = turn(dir, top[0], top[1]), [fx, fy] = turn(dir, foot[0], foot[1]);
        if (up < DROP || falls.some((q) => Math.hypot(q.x - foot[0], q.y - foot[1]) < 7)) continue;
        if (fy - ty > -1.2) falls.push({ x: foot[0], y: foot[1], h: foot[2], up: up + fy - ty, dx: tx - fx, w: f.properties.w ?? 0 }); // läuft vom Betrachter weg: verdeckt
      }
      return pts.map((p) => dataToLngLat(...onSheet(...p, dir)));
    });
    return { ...f, geometry: { ...f.geometry, coordinates } };
  });
  return { features: lifted, falls };
}

/** Rinnsale steigen von der Quelle den Hang hinauf, nie steiler als das Wasser noch laufen kann. */
export function raiseSprings(springs, lift) {
  for (const s of springs) {
    const base = lift(s.x, s.y);
    s.ground = s.y;
    for (const r of s.rills) {
      const [x0, y0] = [s.x, s.y];
      r.raw = r.pts.map(([x, y]) => [x, y, Math.max(base, Math.min(lift(x, y), base + Math.hypot(x - x0, y - y0) * 0.7))]);
      r.pts = r.raw.map((p) => onSheet(...p));
    }
    [s.x, s.y] = onSheet(s.x, s.y, base);
  }
}

/** Dieselben Quellen, für eine andere Blickrichtung angehoben. */
export const turnSprings = (springs, dir) => springs.map((s) => ({ ...s, rills: s.rills.map((r) => ({ ...r, pts: r.raw ? r.raw.map(([x, y, h]) => onSheet(x, y, h, dir)) : r.pts })) }));

/** Vorhang aus Strähnen, Felskanten daneben und Gischt am Fuß, im Ton der Fälle des Rauros. Den Hang dahinter zeigt das Gelände selbst. */
export function buildFall(o, out) {
  const rng = mulberry32(hashXY(o.x, o.y, 0x7a11)), base = o.sort * 1024, add = (l, tone, ring, f) => out.raw(base + l, tone, [ring], f);
  const w = 0.34 + o.w * 0.26, up = Math.max(1.4, o.up), wide = (t) => w * (1 + 0.32 * t), mid = (t) => o.dx * (1 - t) ** 1.4; // t: 0 an der Kante, 1 am Fuß
  const band = (l, tone, a, b, t0, t1, f) => {
    const ts = [0, 0.3, 0.65, 1].map((k) => t0 + (t1 - t0) * k), side = (e, t) => [o.x + mid(t) + e * wide(t), o.y - up * (1 - t)];
    add(l, tone, [...ts.map((t) => side(a, t)), ...ts.reverse().map((t) => side(b, t))], f);
  };
  for (const s of [-1, 1]) add(0, T.CAIRN, blob(o.x + mid(0.08) + s * w * 1.25, o.y - up * 0.94, w * 0.55, w * 0.42, 7, rng, 0.3), null);
  band(1, T.WATER, -1, 1, 0, 1, null);
  band(2, T.WATER_L, -0.92, 0.92, 0.06, 1, VEIL);
  const n = 4 + Math.round(Math.min(3, w * 2));
  for (let i = 0; i < n; i++) {
    const at = -0.86 + ((i + 0.15 + rng() * 0.5) * 1.72) / n, thick = 0.1 + rng() * 0.14, from = rng() * 0.22;
    band(3, i % 3 === 1 ? T.WATER : T.FOAM, at, at + thick, from, i % 3 === 1 ? 0.7 + rng() * 0.2 : 1, i % 3 === 1 ? HAZE : VEIL);
  }
  add(4, T.WHITE, blob(o.x + mid(0), o.y - up, w * 0.95, w * 0.14, 9, rng, 0.2), VEIL); // Kante, über die das Wasser kippt
  add(5, T.WHITE, blob(o.x, o.y + 0.1, w * 2.5, w * 0.95, 12, rng, 0.2), HAZE);
  for (let i = 0; i < 5; i++) add(6, T.FOAM, blob(o.x + (rng() - 0.5) * w * 3, o.y + (rng() - 0.35) * w * 0.8, w * (0.3 + rng() * 0.35), w * (0.2 + rng() * 0.18), 8, rng, 0.3), VEIL);
  for (const s of [-1, 1]) add(7, T.CAIRN, blob(o.x + s * w * (1.7 + rng() * 0.4), o.y + w * 0.25, w * 0.42, w * 0.3, 7, rng, 0.3), null);
}
