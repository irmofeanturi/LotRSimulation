/**
 * Die drei kleinen Dörfer des Breelands als Körper (solid_breeland.js), aus den Bauteilen von Bree und dem Auenland:
 * - Stadel: beiderseits der Oststraße, vor allem Hobbits. Höhlen in einem flachen Südosthang, wenige Häuser.
 * - Schlucht: in einer Mulde zwischen zwei Hangrücken, nach Süden offen.
 * - Archet: Höfe um einen Anger mit Ziehbrunnen, im Norden und Westen steht der Chetwald bis an die Zäune.
 * Maße in Daten-Pixeln um site.at, das Land liegt auf Höhe 0.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, soften, tree } from "./solid_parts.js";
import { gardenPatch, hedgerow, hobbitHole, orchardTree } from "./solid_auenland.js";
import { breeHouse, shed, woodpile } from "./solid_bree.js";

const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

/**
 * Hang als Streifen um einen Mittelpunkt: von Winkel a0 bis a1, von Halbmesser r0 bis r1. high(x, y) gibt die Höhe, an allen
 * Rändern taucht er in den Boden. Zeilen und Spalten sind versetzt, damit keine Strahlen entstehen.
 */
function bank(b, [cx, cy], [a0, a1], [r0, r1], high, plain) {
  const n = plain ? 12 : 26, m = plain ? 4 : 8, first = b.data.length;
  const at = (i, k) => {
    const a = a0 + ((a1 - a0) * Math.max(0, Math.min(n, i + (k % 2) * 0.5 * (i > 0 && i < n)))) / n, r = r0 + ((r1 - r0) * k) / m;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    return [x, y, i === 0 || i === n || k === 0 || k === m ? -0.12 : high(x, y)];
  };
  for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) b.quad(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), STUFF.GREEN, EDGE.NONE);
  const e = 0.15;
  soften(b, first, (x, y) => [(high(x - e, y) - high(x + e, y)) / (2 * e), (high(x, y - e) - high(x, y + e)) / (2 * e)], STUFF.GREEN);
}

/** Getretener Weg, folgt der Höhe und läuft an beiden Enden schmal aus. */
function track(b, line, wide, zOf = () => 0) {
  const side = line.map(([x, y], i) => {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const w = (i === 0 || i === line.length - 1 ? 0.12 : 0.5) * wide, nx = (-(q[1] - p[1]) / l) * w, ny = ((q[0] - p[0]) / l) * w;
    return [[x - nx, y - ny, zOf(x - nx, y - ny) + 0.02], [x + nx, y + ny, zOf(x + nx, y + ny) + 0.02]];
  });
  for (let i = 0; i + 1 < side.length; i++) b.quad(side[i][0], side[i][1], side[i + 1][1], side[i + 1][0], STUFF.WALL, EDGE.NONE);
}

/** Ziehbrunnen mit kleinem Dach. */
export function well(b, [x, y, z = 0], angle, { plain = false } = {}) {
  b.loft([ring(8, 0.19, z - 0.08, { cx: x, cy: y }), ring(8, 0.18, z + 0.17, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(ring(8, 0.18, z + 0.17, { cx: x, cy: y }), STUFF.DARK);
  if (plain) return b;
  const at = frameAt([x, y, z], angle);
  for (const s of [-1, 1]) b.beam(at(s * 0.19, 0, 0), at(s * 0.19, 0, 0.46), 0.045, 0.045, STUFF.ROCK);
  for (const s of [-1, 1]) b.quad(at(-0.27, s * 0.17, 0.42), at(0.27, s * 0.17, 0.42), at(0.27, 0, 0.56), at(-0.27, 0, 0.56), STUFF.ROOF, EDGE.NONE);
  return b;
}

/** Häuser aus einer Liste [x, y, Winkel, Breite, Giebel nach vorn]. */
function houses(b, list, plain, zOf = () => 0) {
  for (const [x, y, a, w, gable] of list) breeHouse(b, [x, y, zOf(x, y)], a, { wide: w, deep: w * 0.6, high: 0.27 + w * 0.09, roof: 0.2 + w * 0.09, gable: Boolean(gable), plain });
}
function holes(b, list, plain, zOf, rng) {
  for (const [x, y, a, w, n] of list) hobbitHole(b, [x, y, zOf(x, y) - 0.06], a, { wide: w, high: w * 0.46, doorSize: 0.35, windows: n, hasMound: true, garden: true, hedge: rng() < 0.5, plain, rng });
}
function trees(b, list, plain, zOf, rng) { for (const [x, y, h] of list) orchardTree(b, [x, y, zOf(x, y) - 0.04], h, rng, { plain }); }

/** Stadel: Die Oststraße läuft bei y = 0 frei hindurch. */
export function buildStaddle(plain = false) {
  const b = new Solid(), rng = dice(1409);
  // flacher Rücken im Nordwesten, seine Seite nach Südosten trägt die Höhlen
  const high = (x, y) => 0.85 * smooth(1.05 - Math.hypot((x + 1.0) / 3.1, (y + 2.75) / 1.55)) - 0.03;
  const first = b.data.length, n = plain ? 16 : 28, turns = plain ? [1, 0.7, 0.35] : [1, 0.84, 0.67, 0.5, 0.33, 0.16];
  const rings = turns.map((q, k) => Array.from({ length: n }, (_, i) => {
    const a = ((i + (k % 2) * 0.5) / n) * TAU, x = -1.0 + Math.cos(a) * 3.25 * q, y = -2.75 + Math.sin(a) * 1.62 * q;
    return [x, y, k ? high(x, y) : -0.12];
  }));
  b.loft(rings, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rings.at(-1), STUFF.GREEN, EDGE.NONE);
  const e = 0.15;
  soften(b, first, (x, y) => [(high(x - e, y) - high(x + e, y)) / (2 * e), (high(x, y - e) - high(x, y + e)) / (2 * e)], STUFF.GREEN);

  holes(b, [
    [-2.75, -1.75, 1.75, 1.15, 2], [-0.95, -1.55, 1.5, 1.35, 2], [0.95, -1.95, 1.05, 1.2, 1], // im Hang nördlich der Straße
    [-2.5, 2.1, -1.35, 1.15, 2], [1.0, 2.35, -1.75, 1.2, 2], // eigene kleine Kuppen im Süden
  ], plain, () => 0, rng);
  houses(b, [
    [2.5, -1.45, 1.62, 0.84], [3.55, -2.3, 1.2, 0.68, 1], [2.85, 1.4, -1.5, 0.8], [-0.7, 1.35, -1.66, 0.74],
    [-3.75, 1.35, -1.4, 0.66, 1], [-3.95, -1.3, 1.72, 0.7],
  ], plain);
  if (!plain) {
    gardenPatch(b, [2.35, 2.75, 0], 0.2, 1.05, 0.72); gardenPatch(b, [-0.75, 2.75, 0], -0.15, 0.95, 0.62); gardenPatch(b, [2.35, -2.75, 0], 0.1, 0.9, 0.62);
    shed(b, [3.75, 1.95, 0], 0.5); woodpile(b, [1.9, 1.55, 0], 0.1); woodpile(b, [-3.2, -1.35, 0], 1.6);
  }
  trees(b, [[-3.7, -2.7, 0.6], [1.7, -3.1, 0.56], [-1.6, 2.2, 0.52], [3.6, -3.2, 0.58], [-3.5, 2.6, 0.6], [0.2, 3.3, 0.54], [3.7, 2.9, 0.56]].slice(0, plain ? 3 : 7), plain, () => 0, rng);
  return b;
}

/** Schlucht: hufeisenförmiger Hang, offen nach Süden. Die Höfe liegen unten in der Mulde. */
export function buildCombe(plain = false) {
  const b = new Solid(), rng = dice(1410);
  const from = 2.35, to = 7.08; // Winkel von Südwesten über Norden bis Südosten
  const high = (x, y) => {
    let a = Math.atan2(y, x); if (a < 1.57) a += TAU;
    const along = smooth((a - from) / 0.95) * smooth((to - a) / 0.95), r = Math.hypot(x, y) / (1 + 0.06 * Math.sin(a * 3 + 1) + 0.05 * Math.cos(a * 5));
    const across = smooth((r - 2.0) / 1.15) * smooth((5.7 - r) / 2.7);
    return along * across * (1.5 + 0.34 * Math.sin(a * 2.6 + 0.6) + 0.16 * Math.sin(a * 6 + r)) - 0.04; // Kuppen und Sättel statt eines gleichmäßigen Walls
  };
  bank(b, [0, 0], [from, to], [1.95, 5.85], high, plain);
  track(b, [[0.5, 5.7], [0.35, 4.6], [0.05, 3.5], [0.15, 2.4], [0.3, 1.3], [0.1, 0.4]], 0.34);

  houses(b, [
    [-1.45, 0.55, 0.1, 0.82], [1.5, 0.75, 3.0, 0.8], [-0.95, -1.2, 1.2, 0.8], [1.15, -0.65, 2.3, 0.66, 1],
    [-1.5, 2.45, -0.25, 0.7, 1], [1.65, 2.5, 3.3, 0.74],
  ], plain);
  const sit = (x, y) => Math.max(0, high(x, y));
  holes(b, [[-2.15, -0.75, 0.35, 1.1, 1], [2.2, -0.6, 2.85, 1.1, 2], [0.3, -2.05, 1.65, 1.2, 2]], plain, () => 0, rng);
  if (!plain) {
    well(b, [0.75, 0.15, 0], 0.4); shed(b, [-0.75, 1.65, 0], 0.9); woodpile(b, [1.05, 1.6, 0], 0.2);
    gardenPatch(b, [-1.25, 3.55, 0], 0.1, 0.95, 0.65); gardenPatch(b, [1.75, 3.6, 0], -0.12, 0.9, 0.62);
  }
  const wood = [];
  for (let i = 0; i < 60 && wood.length < (plain ? 8 : 22); i++) { const a = 2.9 + rng() * 3.6, r = 3.0 + rng() * 2.1, p = [Math.cos(a) * r, Math.sin(a) * r]; if (!wood.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < (rng() < 0.6 ? 0.5 : 1.3))) wood.push([...p, 0.7 + rng() * 0.4]); }
  trees(b, wood, true, sit, rng); // Waldbäume mit einer Krone, sonst wird der Körper zu schwer
  return b;
}

/** Archet: Höfe im Kreis um den Anger, dahinter der Waldrand. */
export function buildArchet(plain = false) {
  const b = new Solid();
  track(b, [[-0.7, 5.4], [-0.5, 4.3], [-0.1, 3.2], [0.1, 2.2], [0.05, 1.2], [-0.35, 0.5]], 0.34);
  well(b, [0.1, -0.1, 0], 0.3, { plain });
  houses(b, [
    [-0.55, -1.85, 1.5, 0.9], [1.1, -1.65, 2.05, 0.74, 1], [2.1, -0.35, 3.05, 0.84], [1.75, 1.35, 3.6, 0.76],
    [-1.95, -0.85, 0.5, 0.78, 1], [-2.1, 0.75, -0.1, 0.86], [-1.35, 2.15, -0.5, 0.7, 1], [2.95, 2.45, 3.4, 0.68],
  ], plain);
  if (!plain) {
    shed(b, [3.0, 0.2, 0], 1.4); shed(b, [-2.95, 1.75, 0], 0.3); shed(b, [0.35, -2.75, 0], 0.1);
    woodpile(b, [-1.35, -1.85, 0], 1.5); woodpile(b, [1.45, 2.15, 0], 0.5); woodpile(b, [2.55, 0.85, 0], 1.3); woodpile(b, [-2.75, -0.35, 0], 0.4);
    gardenPatch(b, [1.45, 3.35, 0], 0.15, 1.0, 0.7); gardenPatch(b, [-2.35, 3.05, 0], -0.3, 0.9, 0.62);
    hedgerow(b, [[2.4, -1.6], [3.3, -0.9], [3.75, 0.3], [3.75, 1.5], [3.65, 3.1], [2.6, 4.05]], { high: 0.17 });
  }
  return b;
}

/** Waldrand um Archet als eigener Körper: Das Laub ist hier STONE, nur dieser Stoff nimmt den Farbton des Kartenstils an. */
export function buildArchetWood(plain = false) {
  const b = new Solid(), rng = dice(1411), wood = [];
  for (let i = 0; i < 200 && wood.length < (plain ? 14 : 34); i++) { // dicht im Norden und Westen, zum Dorf hin offen
    const a = 2.75 + rng() * 2.75, r = 3.2 + rng() * 2.1, p = [Math.cos(a) * r, Math.sin(a) * r];
    if (!wood.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < (plain ? 0.9 : 0.62))) wood.push([...p, 0.95 + rng() * 0.45]);
  }
  for (const [x, y, h] of wood) tree(b, [x, y, -0.04], h, rng, { stuff: STUFF.STONE, plain: true });
  return b;
}
