/** Gemeinsame Handgriffe der Motive: Felsblock, Kluft, Ork, Zugtier, Zeder, Schein. Einheit der Zeichnungen: ein halber Daten-Pixel. */

import { TONE as T, fx, blob, chaikin, lerp } from "../../hires_art.js";
import { clip, line, oval, shape } from "../../hires_kit.js";

export const span = (p, a, b) => a + (b - a) * p.rng();
export const pick = (p, list) => list[Math.floor(p.rng() * list.length)];
const HAZE = fx({ soft: true, a: 0.5 }), THIN = fx({ soft: true, a: 0.28 }), DIM = fx({ a: 0.55 }), LIT = fx({ soft: true, a: 0.75 });
export const VEIL = fx({ a: 0.42 });

/** Dunst, Asche oder Lichtschein ohne Rand. */
export const haze = (p, x, y, rx, ry, tone, thin) => p.add(0, tone, chaikin(blob(x, y, rx, ry, 14, p.rng, 0.2), 1), thin ? THIN : HAZE);
export const shine = (p, l, x, y, rx, ry) => p.add(l, T.GLOW, oval(x, y, rx, ry, 14), LIT);

/** Kantiger Block, halb im Schutt: Licht links oben, der Fuß löst sich auf. */
export function block(p, x, y, r, tones = [T.STONE, T.ASH, T.STONE_L], tall = 0.9) {
  const n = 7, foot = fx({ foot: { y: y + r * 0.3, len: r * 0.6 } });
  const ring = Array.from({ length: n }, (_, i) => { const a = Math.PI + (i / (n - 1)) * Math.PI, k = span(p, 0.78, 1.12); return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * tall * k]; });
  ring.push([x + r * 0.8, y + r * 0.28], [x - r * 0.75, y + r * 0.3]);
  p.add(0, T.SHADOW, oval(x + r * 0.5, y + r * 0.18, r * 1.15, r * 0.26, 10));
  p.add(1, tones[0], ring, foot);
  const cut = x + span(p, -0.15, 0.25) * r;
  p.add(2, tones[1], clip(ring, cut + r * 0.2, y - r * 2, cut - r * 0.15, y + r), foot);
  p.add(3, tones[2], [ring[1], ring[2], ring[3], [cut, y - r * 0.4], [x - r * 0.5, y - r * 0.25]], DIM);
  line(p, 4, T.INK, [ring[0], ring[1], ring[2], ring[3], ring[4]], r * 0.05, r * 0.09);
  if (r > 0.8) line(p, 4, T.HATCH, [[cut, y - r * 0.6], [cut + r * 0.12, y - r * 0.2], [cut - r * 0.05, y + r * 0.1]], r * 0.07, 0.02);
}

/** Schuttfächer: oben fein, unten grob. */
export function talus(p, x, y, w, h, n, tones) {
  for (let i = 0; i < n; i++) { const t = Math.sqrt(p.rng()), q = (p.rng() - 0.5) * w * (0.25 + 0.75 * t); block(p, x + q, y - h * (1 - t), lerp(0.18, 0.62, t * p.rng() + 0.15), tones, 0.8); }
}

/** Felswand als Hintergrund eines Motivs. Oberkante gegeben, jede Spitze mit Licht- und Schattenseite, Fuß und Flanken lösen sich im Gelände auf. */
export function wallRock(p, top, y, split, tones = [T.STONE, T.ASH, T.STONE_L]) {
  p.group();
  const jag = top.flatMap(([a, b], i) => { const q = top[i + 1]; if (!q) return [[a, b]]; const m = (t) => [lerp(a, q[0], t), lerp(b, q[1], t) + span(p, -0.5, 0.5)]; return [[a, b], m(span(p, 0.22, 0.4)), m(span(p, 0.6, 0.78))]; });
  const n = jag.length, [l, r] = [jag[0], jag[n - 1]], high = Math.min(...top.map((q) => q[1])), h = y - high, foot = fx({ foot: { y, len: h * 0.72 } }), soft = fx({ a: 0.8, foot: { y, len: h * 0.8 } });
  p.add(0, tones[0], [...jag, [r[0] + 0.7, y - 0.3], [lerp(r[0], split, 0.4), y], [lerp(l[0], split, 0.5), y - 0.2], [l[0] - 0.7, y - 0.4]], foot);
  for (let i = 1; i < top.length - 1; i++) { // Platten: rechts jeder Spitze Schatten, links Licht
    const [a, b] = top[i], [c, e] = top[i + 1], [g, k] = top[i - 1], s = span(p, -0.6, 0.8);
    p.add(1, tones[1], [[a, b], [lerp(a, c, 0.5), lerp(b, e, 0.5) + 0.2], [c - 0.2, Math.max(b, e) + (y - b) * 0.12], [lerp(a, c, 0.75) + s, y], [lerp(a, c, 0.15) + s, y], [a + s * 0.5, lerp(b, y, 0.45)]], a < split ? soft : foot);
    if (a < split + 1) p.add(2, tones[2], [[a, b + 0.15], [a + s * 0.4, lerp(b, y, 0.4)], [lerp(a, g, 0.4), lerp(b, y, 0.62)], [lerp(a, g, 0.55), lerp(b, k, 0.5) + 0.3]], DIM);
  }
  for (let i = 1; i < n - 1; i++) {
    const [a, b] = jag[i], len = (y - b) * span(p, 0.2, 0.62), s = span(p, -0.7, 0.7);
    line(p, 3, T.INK, [[a, b], [a + s, b + len * 0.4], [a + s * 0.5, b + len * 0.7], [a + s * 1.3, b + len]], 0.15, 0.03, DIM);
    if (p.rng() < 0.7 && i > 1 && i < n - 2) line(p, 4, T.INK, [jag[i], jag[i + 1]], 0.15, 0.06, DIM);
  }
}

/** Ork: krumm, lange Arme, kurzer Hals, kein Gesicht. h Höhe, s Blickrichtung. o: spear, load, bend, chain */
export function orc(p, x, y, h, s, o = {}) {
  const k = h / 10, b = o.bend ?? 0.22, at = (pts) => pts.map(([a, c]) => [x + s * (a - c * b) * k, y + c * k]), w = 0.16 * k;
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.9 * k, y + 0.05, 2.6 * k, 0.5 * k, 9));
  if (o.spear) { line(p, 0, T.BARK_D, at([[2.6, 0], [2.1, -13]]), 0.36 * k); p.add(1, T.STONE, at([[1.7, -12.6], [2.05, -14.8], [2.5, -12.7]])); }
  p.add(1, T.TOWER_D, at([[-1.1, -4], [-1.9, -2], [-1.6, 0], [-0.4, 0], [-0.7, -2], [0.1, -3.4], [0.9, -1.9], [0.7, 0], [2, 0], [1.9, -2.2], [1.2, -4.4]]));
  shape(p, 2, o.coat ?? T.BARK_D, at(chaikin([[-1.3, -3.2], [-1.8, -5.6], [-1.3, -7.8], [0.1, -8.4], [1.4, -7.4], [1.5, -5], [1.3, -3.1], [0, -2.7]], 1)), w);
  p.add(4, T.SHADOW, at([[-1.3, -3.2], [-1.8, -5.6], [-1.3, -7.8], [-0.5, -8], [-0.6, -5], [-0.4, -2.9]]));
  line(p, 4, T.TOWER_M, at(o.load ? [[0.6, -7.4], [0, -9.4], [-0.6, -10]] : [[1, -7.2], [2.1, -5], [2.3, -3.2]]), 0.9 * k, 0.6 * k);
  shape(p, 5, T.TOWER_M, at(chaikin([[0, -8], [-0.1, -9.6], [0.8, -10.3], [1.8, -9.7], [2.2, -8.7], [1.1, -7.8]], 1)), w * 0.8);
  p.add(7, T.TOWER_D, at([[-0.2, -8.8], [-0.1, -9.9], [0.9, -10.6], [1.9, -9.8], [0.8, -9.5]]));
  if (o.load) shape(p, 8, T.EARTH, at(chaikin([[-3, -8.4], [-2.8, -10.8], [-0.6, -11.6], [1, -10.7], [0.5, -9.4], [-1.4, -8]], 1)), w);
}

/** Zugochse der Abgabenwagen, mager, Kopf tief. l Länge. */
export function ox(p, x, y, l, s) {
  const k = l / 10, at = (pts) => pts.map(([a, b]) => [x + s * a * k, y + b * k]);
  p.group(); p.add(0, T.SHADOW, oval(x + 0.6 * k, y, 5 * k, 0.7 * k, 10));
  for (const [a, b] of [[-3.4, -0.2], [-2.5, 0.3], [2.1, -0.2], [3, 0.3]]) p.add(1, T.BARK_D, at([[a - 0.5, -3.4], [a - 0.25, 0], [a + 0.35, 0], [a + 0.6, -3.4]]).map(([q, r]) => [q, r + b * 0.1]));
  shape(p, 2, T.BARK, at(chaikin([[-4.2, -3], [-4.5, -5.6], [-3.4, -6.4], [-0.6, -5.9], [2.2, -6.9], [3.8, -6.1], [5.6, -5.3], [6.8, -3.4], [6.3, -2.7], [5, -3.3], [3.9, -3.5], [2.6, -2.6], [-1.6, -2.7]], 1)), 0.16 * k);
  p.add(4, T.SHADOW, at([[-4.1, -3.2], [-1, -4], [2.4, -4], [3.7, -3.6], [2.6, -2.6], [-1.6, -2.7]]));
  for (const a of [-2.2, -1.3, -0.4]) line(p, 4, T.HATCH, at([[a, -5.4], [a + 0.3, -3.6]]), 0.16 * k, 0.05);
  line(p, 5, T.SAND, at([[5.2, -5.4], [5.6, -6.7], [6.8, -7]]), 0.36 * k, 0.08 * k); line(p, 5, T.BARK_D, at([[-4.3, -5.6], [-5, -4], [-4.8, -2.2]]), 0.24 * k, 0.12 * k);
}

/** Zeder am Hang: schiefer Stamm, flache Schirme. */
export function cedar(p, x, y, h, lean = 0.1) {
  p.group(); p.add(0, T.SHADOW, oval(x + h * 0.22, y, h * 0.42, h * 0.06, 12));
  const at = (t) => [x + lean * h * t * t, y - h * t];
  line(p, 1, T.BARK_D, [at(0), at(0.35), at(0.7), at(0.95)], h * 0.085, h * 0.02);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const t = 0.36 + (i / (n - 1)) * 0.6, [cx, cy] = at(t), r = h * lerp(0.38, 0.12, i / (n - 1)) * span(p, 0.85, 1.12), d = (i % 2 ? 1 : -1) * r * 0.25;
    const pad = chaikin([[cx + d - r, cy + r * 0.12], [cx + d - r * 0.6, cy - r * 0.16], [cx + d, cy - r * 0.3], [cx + d + r * 0.6, cy - r * 0.14], [cx + d + r, cy + r * 0.14], [cx + d + r * 0.3, cy + r * 0.08], [cx + d - r * 0.3, cy + r * 0.2]], 1);
    shape(p, 2 + i * 3, T.PINE_D, pad, h * 0.012); p.add(4 + i * 3, T.PINE_M, chaikin([[cx + d - r * 0.9, cy + r * 0.06], [cx + d - r * 0.5, cy - r * 0.14], [cx + d, cy - r * 0.26], [cx + d + r * 0.3, cy - r * 0.16], [cx + d - r * 0.2, cy - r * 0.02]], 1));
  }
}

/** Glühende Kluft im Fels. */
export function ember(p, pts, w) {
  p.group();
  const mid = pts[Math.floor(pts.length / 2)];
  shine(p, 0, mid[0], mid[1], Math.abs(pts[0][0] - pts[pts.length - 1][0]) * 0.55 + w * 3, w * 4);
  line(p, 1, T.MORD_D, pts, w * 2.4, w * 1.2); line(p, 2, T.LAVA, pts, w * 1.3, w * 0.4); line(p, 3, T.LAVA_H, pts, w * 0.5, w * 0.1);
}

/** Netz zwischen zwei Felsen: Haltefäden und durchhängende Querfäden. */
export function web(p, x, y, rx, ry) {
  p.group();
  const arms = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + span(p, -0.2, 0.2), k = span(p, 0.8, 1.15); return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; });
  for (const [a, b] of arms) line(p, 0, T.STONE_L, [[x, y], [x + a, y + b]], 0.07, 0.05, VEIL);
  for (const t of [0.3, 0.55, 0.8]) arms.forEach(([a, b], i) => { const [c, d] = arms[(i + 1) % 8]; line(p, 1, T.STONE_L, [[x + a * t, y + b * t], [x + (a + c) * 0.42 * t, y + (b + d) * 0.42 * t + 0.08], [x + c * t, y + d * t]], 0.06, 0.05, VEIL); });
}
