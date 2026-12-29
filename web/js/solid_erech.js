/**
 * Der Stein von Erech (solid_erech.js): eine schwarze Kugel, halb in der Kuppe eines kahlen Hügels versunken, mannshoch und allein.
 * Maße in Daten-Pixeln um den Ort aus orte/natur.js.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, soften } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";

const RX = 3.6, RY = 3.2, HIGH = 1.75, BALL = 0.62, FLAT = 0.7; // schräg von oben gesehen wirkt eine wahre Kugel wie ein Ei, deshalb ist sie flacher
const noise = noiseOf(dice(3320));
/** Höhe des Hügels: breite Kuppe, die flach ausläuft, nach Süden etwas steiler. */
const hill = (x, y) => { const w = 1 + noise(Math.atan2(y, x) * 1.3 + 9, 4) * 0.12, d = Math.hypot(x / RX, (y > 0 ? y * 1.1 : y) / RY) / w; if (d >= 1) return 0; const t = 1 - d * d; return HIGH * t * t * (1.25 - 0.25 * t) + noise(x * 0.9, y * 0.9 + 30) * 0.05 * t; };

export function buildErech(plain = false) {
  const b = new Solid(), n = plain ? 18 : 40, R = plain ? 6 : 13, first = b.data.length;
  const at = (k) => Array.from({ length: n }, (_, i) => { const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2, q = 1 - k / (R + 0.35), x = Math.cos(a) * RX * 1.1 * q, y = Math.sin(a) * RY * 1.1 * q; return [x, y, k ? hill(x, y) : -0.12]; });
  const rows = Array.from({ length: R + 1 }, (_, k) => at(k));
  b.loft(rows, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rows.at(-1), STUFF.GREEN);
  const e = 0.2; soften(b, first, (x, y) => [(hill(x + e, y) - hill(x - e, y)) / (2 * e), (hill(x, y + e) - hill(x, y - e)) / (2 * e)]);
  if (plain) return b;
  const rng = dice(61); // verwitterte Brocken im Hang, wo die Erde abgetragen ist
  for (let i = 0; i < 9; i++) { const a = rng() * 6.28, d = 1.4 + rng() * 1.5, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.85; boulder(b, [x, y, hill(x, y) - 0.03], 0.07 + rng() * 0.1, rng); }
  return b;
}

/** Der Stein, ein eigener Körper mit weichem Licht. Er sinkt etwas schief in die Erde, um ihn liegt ein Kranz nackten Bodens. */
export function buildErechStone(plain = false) {
  const b = new Solid(), n = plain ? 10 : 22, m = plain ? 5 : 11, z0 = hill(0, 0) - 0.06, first = b.data.length;
  const at = (k) => { const a = -0.42 + (k / m) * (Math.PI / 2 + 0.42 - 0.04); return ring(n, BALL * Math.cos(a), z0 + BALL * FLAT * Math.sin(a)); };
  const rows = Array.from({ length: m + 1 }, (_, k) => at(k));
  b.loft(rows, { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(rows.at(-1), STUFF.STONE);
  for (let o = first; o < b.data.length; o += STRIDE) { const v = [b.data[o], b.data[o + 1], (b.data[o + 2] - z0) / FLAT], l = Math.hypot(...v) || 1; for (let i = 0; i < 3; i++) b.data[o + 3 + i] = v[i] / l; }
  const bare = (r, up) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, q = r * (1 + noise(i * 0.7, r * 3) * 0.16), x = Math.cos(a) * q, y = Math.sin(a) * q; return [x, y, hill(x, y) + up]; });
  b.loft([bare(0.98, -0.02), bare(0.8, 0.03), bare(0.5, 0.06)], { stuff: STUFF.WALL, edge: EDGE.NONE });
  return b;
}
