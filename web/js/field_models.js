/**
 * Modelle der Landschaft (field_models.js): Bäume, Höfe, Hecken, Felsen. Jedes gibt es einmal, field_layer.js zeigt es an vielen
 * Stellen in eigener Größe, Drehung und Farbe. Maße in Daten-Pixeln, der Fuß liegt bei 0. Ecken wie in solid_kit.js. Kronen und
 * Felsen haben an jeder Ecke eine eigene Richtung, damit sie rund wirken und nicht wie Kristalle.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";

export const SOIL = 9, HAY = 10; // Stoffe, die es nur hier gibt
const { STONE, ROCK, DARK, ROOF, GREEN } = STUFF;

/** Unregelmäßiger Ballen. wild: so weit weicht der Halbmesser ab. flat: Höhe zu Breite. */
function ball(b, [cx, cy, cz], r, { n = 7, m = 5, wild = 0.16, flat = 0.85, stuff = GREEN, rng, low = -0.75 } = {}) {
  const rows = [];
  for (let j = 0; j <= m; j++) {
    const t = Math.asin(low) + ((Math.PI / 2 - Math.asin(low)) * j) / m, tip = j === m, swell = 1 + (rng() - 0.5) * wild;
    rows.push(Array.from({ length: n }, (_, i) => { const a = ((i + (j % 2) / 2) / n) * Math.PI * 2, q = r * (tip ? 1 : swell + (rng() - 0.5) * wild), d = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), Math.sin(t)]; return { p: [cx + d[0] * q, cy + d[1] * q, cz + d[2] * q * flat], n: d }; }));
  }
  const put = (v, s, t) => b.data.push(...v.p, ...v.n, s, t, r, r, stuff, EDGE.NONE);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const k = (i + 1) % n, [a, c, d, e] = [rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]];
    put(a, 0, 0); put(c, 1, 0); put(e, 0, 1);
    if (j < m - 1) { put(c, 1, 0); put(d, 1, 1); put(e, 0, 1); }
  }
}
const stem = (b, r, high, top = 0.6) => b.loft([ring(5, r, -0.05), ring(5, r * top, high)], { stuff: DARK, edge: EDGE.NONE });

/** Laubbaum, 1 hoch. */
function oak(plain) {
  const b = new Solid(), rng = mulberry32(11);
  stem(b, 0.045, 0.45);
  if (plain) { ball(b, [0, 0, 0.62], 0.38, { n: 6, m: 3, rng }); return b; }
  ball(b, [0.02, 0, 0.72], 0.28, { rng });
  for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4, r = 0.2 + rng() * 0.05; ball(b, [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.5 + rng() * 0.1], r, { n: 6, m: 4, rng }); }
  return b;
}
/** Pappel oder Zypresse, schlank. */
function poplar(plain) {
  const b = new Solid(), rng = mulberry32(5);
  stem(b, 0.03, 0.2);
  ball(b, [0, 0, 0.5], 0.13, { n: plain ? 5 : 7, m: plain ? 3 : 6, flat: 3.7, wild: 0.3, rng, low: -0.9 });
  return b;
}
/** Nadelbaum: drei Schirme übereinander. */
function pine(plain) {
  const b = new Solid(), rng = mulberry32(7), tiers = plain ? [[0.14, 0.24, 0.98]] : [[0.14, 0.25, 0.52], [0.36, 0.195, 0.74], [0.58, 0.135, 1]];
  stem(b, 0.028, 0.3);
  for (const [z, r, top] of tiers) {
    const n = plain ? 6 : 8, foot = ring(n, r, z, { rot: z * 7 }).map(([x, y, h], i) => { const q = i % 2 ? 0.78 : 1.06; return [x * q, y * q, h - (i % 2 ? 0 : 0.03) + rng() * 0.02]; }), up = 0.45, s = Math.sqrt(1 - up * up);
    foot.forEach((p, i) => { const q = foot[(i + 1) % n]; for (const [v, m, t] of [[p, p, 0], [q, q, 0], [[0, 0, top], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 1]]) { const l = Math.hypot(m[0], m[1]) || 1; b.data.push(...v, (m[0] / l) * s, (m[1] / l) * s, up, 0.5, t, r, top - z, GREEN, EDGE.NONE); } });
  }
  return b;
}
const fruit = (plain) => { const b = new Solid(), rng = mulberry32(3); stem(b, 0.05, 0.4); ball(b, [0, 0, 0.66], 0.36, { n: plain ? 5 : 7, m: plain ? 3 : 4, rng }); return b; };
const bush = (plain) => { const b = new Solid(), rng = mulberry32(9); ball(b, [0, 0, 0.2], 0.46, { n: 6, m: 3, rng, low: -0.4 }); if (!plain) ball(b, [0.34, 0.14, 0.12], 0.3, { n: 6, m: 3, rng, low: -0.4 }); return b; };
/** Ein Stück Hecke, 1 lang. */
const hedge = () => { const b = new Solid(), rng = mulberry32(13); for (const x of [-0.27, 0.27]) ball(b, [x, 0, 0.12], 0.33, { n: 6, m: 3, flat: 0.95, rng, low: -0.35 }); return b; };

/** Öffnung auf einer Wand quer zu y: Mitte u, unten z. side: -1 oder 1. */
const hole = (b, u, z, w, h, y, stuff) => b.quad([u - w / 2, y, z], [u + w / 2, y, z], [u + w / 2, y, z + h], [u - w / 2, y, z + h], stuff, EDGE.NONE);
/** Gehöft: Steinhaus mit Schornstein und niedrigem Anbau. */
function house(plain) {
  const b = new Solid(), deep = 0.27;
  // Dach mit Überstand: Das Haus ist etwas schmaler als sein Dach
  b.loft([[[-0.55, -deep, 0], [0.55, -deep, 0], [0.55, deep, 0], [-0.55, deep, 0]], [[-0.55, -deep, 0.42], [0.55, -deep, 0.42], [0.55, deep, 0.42], [-0.55, deep, 0.42]]], { stuff: STONE, edge: EDGE.SIDES });
  gable(b, 0.62, 0.35, 0.36, 0.78, 0.55, deep, 0.42);
  if (plain) return b;
  b.box([0.3, 0, 0.6], 0, 0.1, 0.11, 0.34, { stuff: STONE, edge: EDGE.ALL });
  b.box([-0.72, 0.03, 0], 0, 0.4, 0.34, 0.26, { stuff: STONE, roof: 0.16 });
  for (const y of [-deep - 0.004, deep + 0.004]) { hole(b, 0, 0, 0.12, 0.27, y, DARK); for (const u of [-0.34, 0.33]) hole(b, u, 0.16, 0.1, 0.12, y, STUFF.WINDOW); }
  return b;
}
/** Satteldach: halbe Länge, halbe Breite, Traufe, First, dazu die Giebelwand darunter. */
function gable(b, l, w, eave, top, wall, deep, high) {
  const p = [-l, 0, top], q = [l, 0, top];
  b.quad([-l, -w, eave], [l, -w, eave], q, p, ROOF, EDGE.ALL).quad([l, w, eave], [-l, w, eave], p, q, ROOF, EDGE.ALL);
  for (const x of [-wall, wall]) b.quad([x, -deep, high], [x, deep, high], [x, 0.004, top - 0.05], [x, -0.004, top - 0.05], STONE, EDGE.NONE);
}
/** Scheune: höheres Dach, großes Tor. */
function barn(plain) {
  const b = new Solid();
  b.loft([[[-0.6, -0.32, 0], [0.6, -0.32, 0], [0.6, 0.32, 0], [-0.6, 0.32, 0]], [[-0.6, -0.32, 0.34], [0.6, -0.32, 0.34], [0.6, 0.32, 0.34], [-0.6, 0.32, 0.34]]], { stuff: DARK, edge: EDGE.SIDES });
  gable(b, 0.66, 0.42, 0.28, 0.88, 0.6, 0.32, 0.34);
  if (!plain) for (const y of [-0.326, 0.326]) hole(b, 0.1, 0, 0.3, 0.3, y, HAY);
  return b;
}
/** Darre: runder Turm mit Kegeldach und Haube. */
function oast() {
  const b = new Solid();
  b.loft([ring(8, 0.24, 0), ring(8, 0.22, 0.55)], { stuff: STONE, edge: EDGE.ENDS }).loft([ring(8, 0.28, 0.52), ring(8, 0.05, 1.05)], { stuff: ROOF, edge: EDGE.ENDS });
  return b.loft([ring(5, 0.05, 1.03), ring(5, 0.03, 1.2)], { stuff: STONE, edge: EDGE.NONE }).cap(ring(5, 0.03, 1.2), STONE);
}
const stack = () => { const b = new Solid(), rng = mulberry32(2); ball(b, [0, 0, 0.25], 0.5, { n: 7, m: 4, flat: 1.5, wild: 0.08, stuff: HAY, rng, low: -0.35 }); return b; };
const rock = (plain) => { const b = new Solid(), rng = mulberry32(21); ball(b, [0, 0, 0.12], 0.55, { n: plain ? 5 : 7, m: 3, flat: 0.8, wild: 0.42, stuff: ROCK, rng, low: -0.4 }); if (!plain) ball(b, [0.5, 0.22, 0.02], 0.26, { n: 5, m: 3, wild: 0.4, stuff: ROCK, rng, low: -0.3 }); return b; };
/** Acker, 1 mal 1, liegt flach. */
const plot = () => new Solid().quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], SOIL, EDGE.NONE);
/** Rest eines Gebäudes aus alter Zeit: zwei Mauern, drei Säulen, Blöcke. */
function ruin() {
  const b = new Solid(), rng = mulberry32(17);
  b.box([-0.7, -0.2, 0], 0, 0.16, 1.5, 0.75, { stuff: STONE, edge: EDGE.ALL }).box([-0.7, 0.75, 0], 0, 0.16, 0.5, 0.35, { stuff: STONE, edge: EDGE.ALL }).box([-0.2, -0.95, 0], 1.571, 0.16, 1.0, 0.5, { stuff: STONE, edge: EDGE.ALL });
  for (const [x, y, h] of [[0.1, 0.1, 0.95], [0.1, 0.75, 0.4], [0.75, 0.1, 0.62]]) b.loft([ring(7, 0.1, 0, { cx: x, cy: y }), ring(7, 0.085, h, { cx: x, cy: y })], { stuff: STONE, edge: EDGE.NONE }).cap(ring(7, 0.085, h, { cx: x, cy: y }), STONE);
  for (let k = 0; k < 6; k++) b.box([(rng() - 0.3) * 1.8, (rng() - 0.3) * 1.8, 0], rng() * 6, 0.18, 0.14, 0.1 + rng() * 0.06, { stuff: STONE, edge: EDGE.ALL });
  return b;
}

/** still: wächst in der Ferne nicht mit, weil es am Boden anschließt. */
export const MODELS = {
  oak: { make: oak }, poplar: { make: poplar }, pine: { make: pine }, fruit: { make: fruit }, bush: { make: bush }, hedge: { make: hedge, still: true },
  house: { make: house }, barn: { make: barn }, oast: { make: oast }, stack: { make: stack }, rock: { make: rock }, plot: { make: plot, still: true, flat: true }, ruin: { make: ruin },
};
