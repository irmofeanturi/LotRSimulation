/**
 * Fornost Erain (solid_fornost.js): die verlassene Königsstadt am Südhang der Nordhöhen. Drei Mauerringe steigen den Hang hinauf, die
 * Tore stehen leer, der Grünweg läuft als Königsstraße durch alle drei. Oben der gespaltene Bergfried und die Halle ohne Dach.
 * Seit tausend Jahren wächst Gras in den Straßen. buildFornost ist das Mauerwerk, buildFornostHill der Hang mit den Terrassen.
 *
 * Stoffe: STONE grauer Stein Arnors, WALL bemooste Bruchkanten und Pflaster, GREEN Gras, ROOF Königsstraße.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice, frameAt, rubble, steps, tree } from "./solid_parts.js";
import { shrub } from "./solid_harbour.js";
import { noiseOf, smooth } from "./solid_slope.js";
import { along, fell, outside, soft } from "./solid_hang.js";
import { column, fallen, freeArch, graph, husk, panel, ragged, stump } from "./solid_ruinen.js";

const SOUTH = Math.PI / 2, LOW = 0.7, MID = 2.1, HIGH = 3.7; // Höhen der drei Höfe
const LOWER = [[-7.0, -1.4], [-6.5, 2.4], [-4.3, 4.9], [-0.8, 6.2], [3.2, 6.2], [5.8, 4.2], [6.9, 0.8], [6.3, -2.6], [4.2, -5.6], [0, -6.8], [-4.6, -5.4]];
const MIDDLE = [[-4.9, -2.4], [-4.2, 0.6], [-1.6, 2.1], [2.2, 2.1], [4.6, 0.3], [4.8, -2.8], [3.4, -5.4], [0, -6.5], [-3.6, -5.2]];
const UPPER = [[-2.9, -3.4], [-2.3, -1.7], [2.2, -1.7], [2.9, -3.4], [2.5, -5.6], [0, -6.3], [-2.4, -5.6]];
/** Königsstraße vom Ende des Grünwegs durch die Tore, dazu eine Gasse nach Westen und eine nach Osten. */
const STREET = [[3.9, 10.6, 0.04], [3.1, 8.6, 0.1], [2.0, 6.9, 0.5], [1.7, 5.4, LOW], [1.0, 3.4, LOW], [0.3, 2.3, MID], [0.0, 0.2, MID], [0, -1.2, HIGH]];
const LANES = [[[1.4, 4.4, LOW], [-2.6, 3.7, LOW], [-5.2, 1.4, LOW], [-5.7, -1.6, LOW]], [[1.4, 4.2, LOW], [4.4, 2.6, LOW], [5.6, 0, LOW], [5.4, -2.4, LOW]]];

function terraces(noise) {
  const bank = (poly, z, wide) => (x, y, base) => { const d = outside(poly, x, y); return base + (z - base) * (1 - soft(d / (wide + noise(x * 0.7, y * 0.7) * 0.3))); };
  const rings = [bank(LOWER, LOW, 2.1), bank(MIDDLE, MID, 0.95), bank(UPPER, HIGH, 0.95)];
  return (x, y) => {
    let h = -0.12;
    for (const r of rings) h = r(x, y, h);
    const [d, z] = along(STREET, x, y);
    if (d < 1) h += (z - h) * soft((1 - d) / 0.5);
    return h + noise(x * 1.1, y * 1.1) * 0.07 * soft((h + 0.1) * 2);
  };
}

export function buildFornostHill(plain = false) {
  const b = new Solid(), rng = dice(1974), noise = noiseOf(rng), height = terraces(noise);
  fell(b, { at: [0, 0], box: [-9.6, -9.4, 9.4, 10.8], step: plain ? 0.62 : 0.27, ground: () => 0, height: (x, y) => { const h = height(x, y); return h > 0.02 ? h : -1; }, stuffOf: (x, y, z, steep) => {
    const worn = noise(x * 1.9 + 7, y * 1.9);
    if (outside(LOWER, x, y) === 0 && LANES.some((l) => along(l, x, y)[0] < 0.3 + worn * 0.2)) return STUFF.WALL;
    return steep > 0.3 && worn > 0.12 ? STUFF.WALL : STUFF.GREEN;
  } });
  // Königsstraße als eigenes Band, damit ihre Ränder glatt laufen
  const total = STREET.slice(1).reduce((l, p, i) => l + Math.hypot(p[0] - STREET[i][0], p[1] - STREET[i][1]), 0), n = plain ? 14 : 44, bend = (t) => smooth(STREET, t * (STREET.length - 1), false);
  const cut = (i) => { const t = i / n, [x, y] = bend(t), [px, py] = bend(Math.max(0, t - 0.01)), [qx, qy] = bend(Math.min(1, t + 0.01)), l = Math.hypot(qx - px, qy - py) || 1, w = 0.42 - 0.08 * t + noise(t * total, 3) * 0.05; return [-1, 0, 1].map((k) => { const u = x - ((qy - py) / l) * w * k, v = y + ((qx - px) / l) * w * k; return [u, v, Math.max(height(u, v), height(x, y)) + 0.07]; }); };
  for (let i = 0; i < n; i++) { const p = cut(i), q = cut(i + 1); for (const k of [0, 1]) b.quad(p[k], q[k], q[k + 1], p[k + 1], STUFF.ROOF, EDGE.NONE); }
  return b;
}

export function buildFornost(plain = false) {
  const b = new Solid(), rng = dice(2851), o = { rng, plain };
  // Unterer Ring: weit, an drei Stellen eingestürzt
  ragged(b, [[0.6, 6.15, 0, 2.4], [-0.8, 6.1, 0, 2.3], [-2.6, 5.4, 0, 2.0], [-3.2, 5.2, 0, 1.0]], { ...o, thick: 0.56 });
  ragged(b, [[-4.2, 4.75, 0, 1.5], [-5.3, 3.5, 0, 2.2], [-6.4, 2.3, 0, 2.3], [-6.8, 0.2, 0, 1.9], [-6.9, -1.4, 0, 1.2], [-6.4, -2.4, 0, 1.0]], { ...o, thick: 0.56 });
  ragged(b, [[3.1, 6.1, 0, 2.5], [4.6, 5.1, 0, 2.2], [5.7, 4.15, 0, 2.4], [6.4, 2.4, 0, 1.4], [6.6, 1.8, 0, 0.95]], { ...o, thick: 0.56 });
  ragged(b, [[6.8, 0.6, 0, 1.6], [6.5, -1.4, 0, 2.2], [6.2, -2.6, 0, 2.1], [5.2, -4.2, 0, 1.6], [4.2, -5.4, 0, 2.3]], { ...o, thick: 0.56 });
  // Mittlerer Ring mit eigener Futtermauer über dem unteren Hof
  ragged(b, [[-0.7, 2.05, 0.4, 3.4], [-1.7, 2.0, 0.4, 3.2], [-3.0, 1.25, 0.4, 2.5], [-4.1, 0.55, 0.4, 3.0], [-4.75, -2.3, 0.4, 3.3], [-3.5, -5.1, 0.4, 2.7]], { ...o, thick: 0.48 });
  ragged(b, [[1.3, 2.05, 0.4, 3.5], [2.3, 2.0, 0.4, 3.0], [3.5, 1.1, 0.4, 2.3], [4.5, 0.3, 0.4, 2.8], [4.7, -2.7, 0.4, 3.2], [3.4, -5.2, 0.4, 3.4]], { ...o, thick: 0.48 });
  // Oberburg
  ragged(b, [[-0.8, -1.75, 1.8, 4.6], [-2.2, -1.75, 1.8, 4.9], [-2.8, -3.4, 1.8, 4.4], [-2.35, -5.5, 1.8, 4.7], [0, -6.2, 1.8, 4.2], [2.4, -5.5, 1.8, 4.8], [2.8, -3.4, 1.8, 4.3], [2.15, -1.75, 1.8, 5.0], [0.8, -1.75, 1.8, 4.6]], { ...o, thick: 0.42 });
  // Tor des Königs: zwei eckige Türme, der Bogen dazwischen steht noch
  const gate = frameAt([1.9, 6.15, LOW - 0.1], SOUTH);
  stump(b, gate(1.2, 0, 0), 0.98, 3.9, { ...o, low: 2.5, turn: 2.6, belts: [0.8], slits: [[SOUTH, 1.5, 0.2, 0.6], [Math.PI, 1.9, 0.2, 0.6]], sink: 1 });
  stump(b, gate(-1.25, 0, 0), 0.98, 2.7, { ...o, low: 1.3, turn: 3.6, belts: [0.9], slits: [[SOUTH, 0.7, 0.2, 0.5]], sink: 1 });
  panel(b, gate, -0.62, 0.62, graph([[-0.62, 2.15], [0, 2.4], [0.62, 2.7]]), { ...o, deep: 0.8, holes: [{ u: 0, wide: 0.94, high: 1.55 }], jag: 0.1 });
  // Ecktürme: rund an der Unterstadt, eckig am mittleren Ring
  stump(b, [-6.2, 2.75, LOW - 0.2], 0.95, 3.0, { ...o, sides: 12, rot: 0, low: 1.5, turn: 2.4, belts: [0.8], slits: [[2.6, 1.3, 0.18, 0.5]] });
  stump(b, [5.75, 4.05, LOW - 0.2], 0.95, 2.3, { ...o, sides: 12, rot: 0, low: 1.1, turn: -0.6 });
  stump(b, [-4.55, -0.3, MID - 0.4], 1.0, 3.7, { ...o, low: 2.0, turn: -2.4, belts: [0.7], slits: [[Math.PI, 1.6, 0.2, 0.6], [SOUTH, 1.4, 0.2, 0.6]], sink: 1.4 });
  stump(b, [4.6, -1.2, MID - 0.4], 1.0, 2.7, { ...o, low: 1.4, turn: 0.4, belts: [0.8], slits: [[0, 1.2, 0.2, 0.55]], sink: 1.4 });
  // Bergfried, der Länge nach gespalten: Die Nordwestecke ragt hoch auf
  stump(b, [-1.25, -4.55, HIGH - 0.1], 1.5, 5.6, { ...o, low: 1.9, turn: -2.5, taper: 0.88, wall: 0.32, belts: [0.95], sink: 1, slits: [[SOUTH, 1.15, 0.26, 0.7], [Math.PI, 1.6, 0.26, 0.8], [Math.PI, 3.3, 0.26, 0.8], [-SOUTH, 1.6, 0.26, 0.8], [-SOUTH, 3.2, 0.26, 0.8]] });
  // Königshalle: Giebel mit hohen Fenstern, Bogenreihen an den Seiten
  const hall = frameAt([1.25, -3.9, HIGH - 0.02], SOUTH), arcade = (n, from, gap, wide, high) => Array.from({ length: n }, (_, i) => ({ u: from + i * gap, wide, high }));
  panel(b, (u, v, z) => hall(u, v - 1.45, z), -1.0, 1.0, graph([[-1, 1.5], [-0.5, 2.5], [0, 3.0], [0.45, 2.4], [0.62, 1.5], [1, 1.2]]), { ...o, deep: 0.26, holes: [{ u: -0.42, wide: 0.34, high: 1.75, low: 0.5 }, { u: 0.12, wide: 0.34, high: 2.1, low: 0.5 }], jag: 0.08 });
  panel(b, (u, v, z) => hall(u, v + 1.45, z), -1.0, 1.0, graph([[-1, 0.8], [-0.4, 1.5], [0.3, 1.3], [1, 1.9]]), { ...o, deep: 0.26, holes: [{ u: 0, wide: 0.6, high: 1.1 }], jag: 0.1 });
  for (const [s, tops] of [[1, [[-1.45, 1.4], [0, 1.6], [0.8, 0.7], [1.45, 1.8]]], [-1, [[-1.45, 1.7], [-0.5, 1.5], [0.4, 1.7], [1.45, 0.9]]]]) panel(b, (u, v, z) => hall(s * (1 - v), u, z), -1.45, 1.45, graph(tops), { ...o, deep: 0.24, holes: arcade(3, -0.92, 0.92, 0.52, 1.05), jag: 0.1 });
  // Mittlerer Hof: leeres Tor, Säulengang, Treppen
  freeArch(b, frameAt([0.3, 2.0, LOW + 0.3], SOUTH), 1.05, 2.7, { thick: 0.34, deep: 0.55, sink: 0.6, plain });
  freeArch(b, frameAt([0, -1.75, MID + 0.5], SOUTH), 0.95, 2.4, { thick: 0.28, deep: 0.45, sink: 0.6, upto: 0.72, plain });
  steps(b, [0.75, 3.25, LOW - 0.05], [0.35, 2.1, MID], 1.0, { n: 7, stuff: STUFF.WALL, plain }); steps(b, [0, -0.45, MID - 0.05], [0, -1.7, HIGH], 0.9, { n: 8, stuff: STUFF.WALL, plain });
  for (const [i, h, cap] of [[0, 1.5, 1], [1, 1.5, 1], [2, 0.6, 0], [3, 1.15, 0], [4, 1.5, 1]]) column(b, [-3.9 + i * 0.62, -0.9 - i * 0.16, MID], 0.13, h, { cap: !!cap, plain });
  if (!plain) { b.box([-3.59, -0.98, MID + 1.5], SOUTH - 0.25, 0.9, 0.26, 0.17, { stuff: STUFF.STONE }); fallen(b, [-2.3, -0.4, MID], 0.5, 1.2, 0.12, rng); }
  // Häuser der Unterstadt längs der Gassen, zwei im mittleren Hof
  const homes = [[-1.4, 4.75, 1.72, 1.5, 0.95, 1.15], [-3.4, 2.85, -1.1, 1.3, 0.9, 1.0], [-5.55, 0.2, 0.1, 1.3, 0.85, 1.2], [-5.6, -2.0, 0.05, 1.1, 0.9, 0.8], [3.7, 4.5, 2.35, 1.35, 0.9, 1.1], [3.2, 2.7, -0.7, 1.2, 0.8, 0.9], [5.65, 1.4, 3.0, 1.15, 0.85, 1.0], [5.5, -3.0, 3.3, 1.2, 0.85, 1.1], [-0.6, 3.35, 1.4, 1.1, 0.7, 0.75]];
  for (const [x, y, a, w, d, h] of homes) husk(b, [x, y, LOW], a, w, d, h, o);
  husk(b, [3.2, -0.4, MID], 2.6, 1.3, 0.95, 1.1, o); husk(b, [-1.9, 0.9, MID], -1.3, 1.2, 0.85, 0.95, o);
  if (plain) return b;
  for (const [x, y, z, r, n] of [[-3.7, 5.1, 0.35, 0.7, 14], [6.8, 1.2, 0.35, 0.6, 12], [-6.2, -2.9, 0.4, 0.7, 10], [-0.1, -3.4, HIGH, 0.7, 12], [3.0, 6.7, 0.3, 0.5, 9], [3.6, 0.6, MID - 0.6, 0.6, 9]]) rubble(b, [x, y, z], r, n, rng, { size: 0.2 });
  for (const [x, y, z, h] of [[-4.6, 3.1, LOW, 1.15], [4.9, -4.1, LOW, 1.2], [2.6, 0.7, MID, 1.0], [-3.2, -3.9, MID, 1.25], [2.35, 4.9, LOW, 0.85], [-2.4, 6.3, 0.2, 0.9], [6.9, -0.6, 0.2, 0.95]]) tree(b, [x, y, z - 0.05], h, rng);
  for (let i = 0; i < 16; i++) { const a = rng() * 6.28, r = 6.6 + rng() * 1.2; shrub(b, [Math.cos(a) * r, Math.sin(a) * r * 0.92], 0.12 + rng() * 0.12, rng); }
  return b;
}
