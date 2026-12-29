/**
 * Die Furten des Isen als Körper (solid_isenfords.js): Der Fluss teilt sich an einer flachen Insel und läuft breit über Kies. Trittsteine
 * führen durch beide Arme, an den Ufern liegen alte Erdwälle offen zur Straße, daneben die grünen Hügel früherer Kämpfe.
 *
 * Drei Körper um denselben Punkt: buildIsenBed (Kies und Wasser), buildIsenFords (Wälle, Steine, Hügel), buildIsenGraves (die Gräber
 * der Gefallenen auf der Insel mit dem Ring aus Speeren, erst nach der Schlacht).
 */

import { STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, shrub, tree } from "./solid_parts.js";
import { boulder } from "./solid_slope.js";
import { barrow, rampart, reeds, shallows, spear, spill, standingStone, stepStone } from "./solid_fords.js";

const RIVER = [[0.05, -5.2], [-0.16, -3.9], [-0.18, -2.5], [0.0, -1.0], [0.1, 0.4], [0.0, 2.0], [-0.28, 3.6], [-0.75, 4.95]]; // Lauf des Isen
const swell = (t) => 0.24 + 1.5 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.78)))) ** 1.2; // halbe Breite des Wassers

export function buildIsenBed(plain = false) {
  const b = new Solid(), rng = dice(25);
  // Kies zu beiden Seiten, läuft in die Wiese aus
  for (const [x, y, r] of [[-1.45, -1.4, 1.25], [-1.6, 0.9, 1.4], [-1.1, 2.9, 1.0], [1.5, -1.5, 1.2], [1.7, 0.9, 1.45], [1.0, 2.7, 1.1], [0, -3, 0.95], [-0.2, 3.9, 0.7]]) { const p = rng() * 6, q = rng() * 6; spill(b, [x, y], (a) => r * (0.88 + 0.1 * Math.sin(a * 2 + p) + 0.08 * Math.sin(a * 5 + q)), { high: 0.045, n: plain ? 10 : 24, sink: 0.01 }); }
  shallows(b, RIVER, swell, { z: 0.06, n: plain ? 10 : 26, foamy: (t, s) => (t > 0.3 && t < 0.72 ? 0.16 * (1 - Math.abs(s)) : 0) });
  // Die Insel: Kies am Rand
  const isle = (k) => (a) => k * (0.62 * 1.95) / Math.hypot(1.95 * Math.cos(a), 0.62 * Math.sin(a)) * (0.94 + 0.07 * Math.sin(a * 3 + 1));
  const first = b.data.length; spill(b, [0, 0.1], isle(1.12), { high: 0.05, n: plain ? 12 : 28, sink: 0 });
  for (let o = first; o < b.data.length; o += 12) b.data[o + 2] += 0.075;
  return b;
}

export function buildIsenFords(plain = false) {
  const b = new Solid(), rng = dice(3019);
  // Erdwälle: halbrund um beide Zugänge, die Straße läuft durch die Lücke
  const work = (cx, cy, r, list, high) => { for (const [a0, a1] of list) rampart(b, Array.from({ length: 6 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95]; }), { high, wide: 1.15, n: 16, dip: (t) => 0.86 + 0.14 * Math.sin(t * 17), plain }); };
  work(-3.0, 0.75, 1.75, [[0.62, 2.6], [3.62, 5.6]], 0.62);
  work(3.0, 0.85, 1.6, [[-2.55, -0.05], [0.95, 2.95]], 0.55);
  if (!plain) { // Reste der Pfahlwand auf der Krone
    for (const [cx, cy, r, a0, a1] of [[-3.0, 0.75, 1.75, 0.95, 2.3], [-3.0, 0.75, 1.75, 3.95, 5.3], [3.0, 0.85, 1.6, -2.15, -0.5]]) for (let a = a0; a < a1; a += 0.13) if (rng() < 0.6) { const h = 0.16 + rng() * 0.3; standingStone(b, [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95, 0.46], a, 0.09, h, { deep: 0.09, lean: (rng() - 0.5) * 0.5, tip: 0.3, stuff: STUFF.ROCK }); }
  }
  // Trittsteine: zwei lockere Reihen neben der Straße durch beide Arme
  for (const [x, y, r] of [[-1.72, 0.18, 0.2], [-1.36, 0.02, 0.23], [-0.98, -0.06, 0.2], [-0.64, -0.12, 0.17], [0.62, -0.42, 0.18], [0.98, -0.36, 0.22], [1.36, -0.3, 0.2], [1.72, -0.12, 0.21], [-1.5, 0.98, 0.17], [-1.1, 0.86, 0.19], [-0.74, 0.8, 0.16], [0.7, 0.62, 0.16], [1.08, 0.66, 0.19], [1.5, 0.8, 0.18]]) stepStone(b, [x, y], r, 0.15 + rng() * 0.03, rng, { turn: rng() * 0.6 - 0.3, plain });
  // Zwei alte Hügel am Ostufer, längst grün
  barrow(b, [2.3, -2.9], 0.95, 0.5, { plain }); barrow(b, [3.5, -2.3], 0.75, 0.38, { plain });
  // Findlinge am Rand der Furt, Wegstein der Mark am Westufer
  for (const [x, y, r] of [[-1.75, -1.9, 0.24], [1.85, -1.2, 0.2], [1.5, 2.3, 0.26], [-1.6, 2.4, 0.2], [0.5, -2.7, 0.18], [-0.5, 3.1, 0.17]]) if (!plain || r > 0.21) boulder(b, [x, y, 0], r, rng, STUFF.STONE);
  standingStone(b, [-1.95, -0.62], 0.5, 0.34, 0.95, { lean: 0.06, plain });
  if (!plain) for (const [x, y] of [[-0.72, -2.9], [0.75, -3.3], [-1.05, 3.4], [0.62, 3.2], [-1.6, -1.2]]) reeds(b, [x, y], 0.4, rng, { n: 6 });
  for (const [x, y, h] of [[-2.6, -2.7, 0.8], [-3.3, -2.3, 0.62], [2.5, 3.3, 0.78]]) tree(b, [x, y], h, rng, { plain });
  // Gras auf der Insel
  if (!plain) for (const [x, y] of [[0.05, -1.15], [-0.12, 1.2], [0.2, 1.5]]) shrub(b, [x, y], 0.13, rng);
  return b;
}

export function buildIsenGraves(plain = false) {
  const b = new Solid(), rng = dice(163);
  // Auf der Insel der größere Hügel, umsteckt mit Speeren, am Ufer die kleineren
  const ringed = (x, y, r, h, n, flag) => {
    barrow(b, [x, y, 0.05], r, h, { plain });
    for (let i = 0; i < n; i++) if (!plain || i % 2 === 0) { const a = (i / n) * TAU + 0.3, q = r * 0.93; spear(b, [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.92, 0.04], 0.62 + rng() * 0.12, a + (rng() - 0.5), 0.05 + rng() * 0.08, { flag: flag && i % 4 === 1 ? 0.26 : 0 }); }
  };
  ringed(0.02, -0.85, 0.56, 0.42, 12, true);
  ringed(-2.5, 3.1, 0.7, 0.4, 10, false);
  ringed(-3.55, 3.35, 0.52, 0.3, 7, false);
  return b;
}
