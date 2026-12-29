/**
 * Der Carrock (solid_carrock.js): ein einzelner Fels mitten im Anduin, steil auf allen Seiten, oben flach getreten. Stufen führen
 * vom Fuß hinauf, darunter liegt eine kleine Höhle, und große flache Steine bilden die Furt zum Ostufer.
 * Maße in Daten-Pixeln. Das Land liegt auf 0, der Spiegel des Stroms 0,5 tiefer.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { stepStone } from "./solid_fords.js";
import { crag, turnTo } from "./solid_nature.js";

const HIGH = 2.45, noise = noiseOf(dice(2941));
const edge = (a) => 1.1 + 0.2 * Math.cos(2 * (a - 1.45)) + 0.1 * Math.sin(3 * a + 1);
const STEEP = [[0, 1.12], [0.1, 1], [0.3, 0.97], [0.36, 0.86], [0.6, 0.84], [0.66, 0.74], [0.92, 0.72], [1, 0.66]];
const FROM = 0.4, TURN = 1.85; // Winkel, an dem die Treppe beginnt, und wie weit sie um den Fels läuft

export function buildCarrock(plain = false) {
  const b = new Solid(), rng = dice(2942);
  const wall = crag(b, [0, 0], { edge, steep: STEEP, high: (a) => HIGH + 0.05 * Math.cos(a - 4), noise, rough: 0.34, sink: 0.95, n: plain ? 18 : 52, m: plain ? 5 : 12 });
  if (plain) return b;
  // Stufen, in den Fels gehauen
  const n = 26;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), a = FROM + t * TURN, z = 0.02 + t * (HIGH - 0.02), r = wall(a, z) + 0.03, w = 0.4;
    b.box([Math.cos(a) * (r - w * 0.3), Math.sin(a) * (r - w * 0.3), z - 0.34], a, (TURN / n) * r * 1.5, w, 0.34, { stuff: STUFF.WALL, edge: EDGE.NONE });
  }
  // Kleine Höhle am Fuß, unter der Treppe
  const h = 2.1, c = [Math.cos(h), Math.sin(h)], out = (u, z, d = 0.05) => { const r = wall(h, z) + d; return [c[0] * r - c[1] * u, c[1] * r + c[0] * u, z]; };
  const arch = [[-0.2, -0.05], [-0.21, 0.2], [-0.12, 0.38], [0.03, 0.43], [0.16, 0.33], [0.21, 0.14], [0.2, -0.05]];
  for (let i = 1; i + 1 < arch.length; i++) { const [p, q, s] = [arch[0], arch[i], arch[i + 1]].map(([u, z]) => out(u, z, 0.09)); b.quad(p, q, s, s.map((v, j) => v + (p[j] - v) * 0.01), STUFF.DARK, EDGE.NONE); }
  for (let i = 0; i < 26; i++) { const a = rng() * 6.283, r = wall(a, 0) + 0.02 + rng() * 0.35, s = 0.1 + rng() * 0.2; if (Math.abs(turnTo(a, FROM)) < 0.4 || Math.abs(turnTo(a, h)) < 0.35) continue; boulder(b, [Math.cos(a) * r, Math.sin(a) * r, -0.55 + rng() * 0.1], s, rng, STUFF.STONE); }
  return b;
}

/** Die Furt: flache Steine vom Fuß der Treppe zum Ostufer. */
export function buildCarrockFord(plain = false) {
  const b = new Solid(), rng = dice(77), line = [[1.2, 0.5], [1.62, 0.72], [2.55, 0.95], [2.95, 1.12], [3.35, 1.2]];
  for (const [x, y] of line) stepStone(b, [x, y], 0.23 + rng() * 0.05, -0.36 + rng() * 0.05, rng, { stuff: STUFF.WALL, turn: rng() * 3, plain });
  return b;
}
