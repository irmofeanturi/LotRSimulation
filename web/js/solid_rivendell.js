/**
 * Bruchtal als Körper (solid_rivendell.js): das Letzte Heimelige Haus auf seiner Felsterrasse zwischen den beiden Armen des
 * Bruinen und, als zweiter Körper mit eigenen Farben, das Tal darum: Felswände mit Wasserfällen, der Pfad in Kehren, die
 * schmale Brücke ohne Geländer, Kiefern oben, Buchen und Eichen unten. Maße in Daten-Pixeln, die Felsfüße folgen dem Fluss.
 *
 * Stoffe im Haus: ROCK Fels, STONE Putz und heller Stein, ROOF Schindeln, GREEN Rasen, WALL Laub.
 * Stoffe im Tal: ROCK Fels, Pfad und Brücke, STONE Kiefern, ROOF Wasser, GREEN bewachsener Hang, WALL Laub.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { at: AT, valley: VALLEY } = SITES.Rivendell;
const from = ([ox, oy]) => ([x, y]) => [x - ox, y - oy];
const WATER = STUFF.ROOF, LEAVES = STUFF.WALL, NEEDLES = STUFF.STONE, TRACK = STUFF.ROCK;

/** Findling und Busch wie in solid_harbour.js, hier mit eigenem Stoff und auf jeder Höhe. */
function boulder(b, [cx, cy, z], r, rng) {
  const bump = Array.from({ length: 6 }, () => 0.75 + rng() * 0.5), rot = rng() * 6, at = (k, h) => ring(6, r * k, z + h, { rot }).map(([x, y, q], i) => [cx + x * bump[i], cy + y * bump[i], q + (h > 0 ? (bump[i] - 1) * r * 0.5 : 0)]);
  b.loft([at(1, -0.1), at(0.8, r * 0.7)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(at(0.8, r * 0.7), STUFF.ROCK);
}
function shrub(b, [cx, cy, z], r, rng) {
  const at = (k, h) => ring(7, r * k * (0.9 + rng() * 0.2), z + h * r, { cx, cy, rot: rng() });
  b.loft([at(0.7, -0.2), at(1, 0.6), at(0.65, 1.2), at(0.05, 1.45)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
}

/** Weiche Kurve durch die Werte list an der Stelle t (0 bis list.length - 1). */
function smooth(list, t, closed = false) {
  const n = list.length, i = Math.min(Math.floor(t), closed ? n - 1 : n - 2), f = t - i, at = (k) => list[closed ? (k + n) % n : Math.max(0, Math.min(n - 1, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((v, k) => v + 0.5 * f * (c[k] - a[k] + f * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + f * (3 * (v - c[k]) + d[k] - a[k]))));
}

/** Weiches Rauschen von -1 bis 1 auf einem Gitter. */
function noiseOf(rng) {
  const N = 64, grid = Array.from({ length: N * N }, () => rng() * 2 - 1), ease = (t) => t * t * (3 - 2 * t), g = (i, j) => grid[(((i % N) + N) % N) * N + (((j % N) + N) % N)];
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
}

/** Ein Hang als Netz: Reihen quer zum Tal, jede vom Fuß bis zum Rücken. at(u, v) liefert den Punkt darauf, u und v von 0 bis 1. */
class Slope {
  constructor(rows, closed = false) { this.rows = rows; this.closed = closed; }
  at(u, v) {
    const { rows, closed } = this, n = closed ? rows.length : rows.length - 1, s = closed ? (((u % 1) + 1) % 1) * n : Math.max(0, Math.min(1, u)) * n, i = Math.min(Math.floor(s), n - 1), m = rows[0].length - 1, q = Math.max(0, Math.min(1, v)) * m, j = Math.min(Math.floor(q), m - 1);
    const a = rows[i], b = rows[(i + 1) % rows.length];
    return lerp3(lerp3(a[j], b[j], s - i), lerp3(a[j + 1], b[j + 1], s - i), q - j);
  }
  /** Waagrechte Richtung hangab. */
  down(u, v) { const a = this.at(u, v - 0.06), b = this.at(u, v + 0.06), d = [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }
  /**
   * Als Fels zeichnen. Jede Fläche bekommt die gemittelte Richtung ihrer Nachbarn, auf wenige Stufen gerundet: Benachbarte
   * Flächen teilen sich Licht und Pinselstrich und wirken wie eine Felsplatte statt wie ein Mosaik. mild: Wiesen liegen heller im Licht.
   */
  draw(b, stuffOf = () => STUFF.ROCK, mild = 0) {
    const { rows, closed } = this, n = rows.length, m = rows[0].length, row = (i) => rows[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let normal = rows.map((r, i) => r.map((_, j) => { const p = row(i - 1)[j], q = row(i + 1)[j], o = r[Math.max(0, j - 1)], t = r[Math.min(m - 1, j + 1)], [ax, ay, az] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], [cx, cy, cz] = [t[0] - o[0], t[1] - o[1], t[2] - o[2]], v = [ay * cz - az * cy, az * cx - ax * cz, ax * cy - ay * cx], l = (Math.hypot(...v) || 1) * (v[2] < 0 ? -1 : 1); return v.map((k) => k / l); }));
    const near = (i) => (closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i)));
    for (let pass = 0; pass < SOFT; pass++) normal = normal.map((r, i) => r.map((v, j) => v.map((c, q) => c * 2 + normal[near(i - 1)][j][q] + normal[near(i + 1)][j][q] + r[Math.max(0, j - 1)][q] + r[Math.min(m - 1, j + 1)][q])).map((v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); })); // Nachbarn angleichen: große Platten statt Kacheln
    for (let i = 0; i < n - (closed ? 0 : 1); i++) for (let j = 0; j + 1 < m; j++) {
      const k = (i + 1) % n, start = b.data.length, v = [0, 1, 2].map((c) => normal[i][j][c] + normal[k][j][c] + normal[k][j + 1][c] + normal[i][j + 1][c]), l = Math.hypot(...v) || 1, stuff = stuffOf(j, i, v[2] / l), up = v[2] + (stuff === STUFF.GREEN ? mild * l : 0), q = Math.hypot(v[0], v[1], up) || 1, plate = facet([v[0] / q, v[1] / q, up / q]);
      b.quad(rows[i][j], rows[k][j], rows[k][j + 1], rows[i][j + 1], stuff, EDGE.NONE);
      for (let o = start; o < b.data.length; o += STRIDE) for (let c = 0; c < 3; c++) b.data[o + 3 + c] = plate[c];
    }
    return this;
  }
}
const SOFT = 3; // so oft werden die Richtungen der Felsflächen angeglichen
/** Richtung einer Felsplatte: 14 Himmelsrichtungen, sieben Neigungen. */
function facet([x, y, z]) {
  const a = (Math.round((Math.atan2(y, x) / TAU) * 14) / 14) * TAU, t = Math.round((Math.acos(Math.min(1, z)) / (Math.PI / 2)) * 7) / 7 * (Math.PI / 2);
  return [Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t)];
}
/** Zwischen die Punkte einer Reihe weiche Zwischenpunkte legen. */
const finer = (row, k) => { const out = []; for (let i = 0; i <= (row.length - 1) * k; i++) out.push(smooth(row, i / k)); return out; };

/** Band auf einem Hang: line sind Stellen [u, v]. Außen trägt eine niedrige Mauer den Pfad, innen ist er in den Fels geschnitten. */
function terracePath(b, slope, line, wide, { stuff = TRACK, lift = 0.09, plain = false } = {}) {
  const pts = [];
  for (let i = 1; i < line.length; i++) { const n = plain ? 6 : 16; for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push([line[i - 1][0] + ((line[i][0] - line[i - 1][0]) * k) / n, line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * k) / n]); }
  const mid = pts.map(([u, v]) => { const p = slope.at(u, v), d = slope.down(u, v); return [p[0] + d[0] * wide * 0.4, p[1] + d[1] * wide * 0.4, p[2] + lift]; });
  ribbon(b, mid, wide, { stuff, skirt: 0.55 });
  return mid;
}

/** Waagrechtes Band entlang der Punkte. skirt: so tief reicht die Mauer darunter. */
function ribbon(b, pts, wide, { stuff = TRACK, skirt = 0 } = {}) {
  const side = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(...d) || 1; return [(-d[1] / l) * wide / 2, (d[0] / l) * wide / 2]; });
  const at = (i, s, z = 0) => [pts[i][0] + side[i][0] * s, pts[i][1] + side[i][1] * s, pts[i][2] - z];
  for (let i = 0; i + 1 < pts.length; i++) {
    b.quad(at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1), stuff, EDGE.NONE);
    if (skirt) for (const s of [-1, 1]) b.quad(at(i, s, skirt), at(i + 1, s, skirt), at(i + 1, s), at(i, s), stuff, EDGE.NONE);
  }
}

/** Fall über einen Hang: Wasser folgt dem Fels an der Stelle u, oben schmal, unten breiter. from, to: v von oben nach unten. */
function cascade(b, slope, u, [v0, v1], wide, rng, plain) {
  const n = 12, pts = Array.from({ length: n + 1 }, (_, i) => { const v = v0 + ((v1 - v0) * i) / n, p = slope.at(u, v), d = slope.down(u, Math.max(0.08, Math.min(0.5, v))); return { p: [p[0] + d[0] * 0.16, p[1] + d[1] * 0.16, p[2] + 0.07], d }; });
  for (let i = 1; i <= n; i++) if (pts[i].p[2] > pts[i - 1].p[2] - 0.01) pts[i].p[2] = pts[i - 1].p[2] - 0.01; // Wasser läuft nie bergauf
  const sway = Array.from({ length: n + 1 }, () => [(rng() - 0.5) * wide * 0.5, 0.62 + rng() * 0.5]);
  const strand = (off, w0, w1, out, a = 0, z = n) => { for (let i = a; i < z; i++) { const edge = (k, s) => { const { p, d } = pts[k], w = off + sway[k][0] + s * ((w0 + ((w1 - w0) * (k - a)) / (z - a)) / 2) * sway[k][1]; return [p[0] - d[1] * w + d[0] * out, p[1] + d[0] * w + d[1] * out, p[2] + out * 0.4]; }; b.quad(edge(i + 1, -1), edge(i + 1, 1), edge(i, 1), edge(i, -1), WATER, EDGE.NONE); } };
  // Drei Stufen: Auf jedem Absatz staut sich das Wasser, wird breiter und fällt ein Stück versetzt weiter. Nah dran teilt es sich in Adern
  for (let t = 0, off = 0; t < 3; t++) {
    const from = t * 4, to = from + 4, next = off + (t % 2 ? -1 : 1) * wide * (0.3 + rng() * 0.35);
    const veins = plain ? [[0, 1]] : [[-0.42, 0.34], [0.02, 0.5], [0.46, 0.26]];
    for (const [side, part] of veins) strand(off + side * wide * (0.8 + t * 0.25), wide * part * 0.7, wide * part * (1.15 + t * 0.25), side ? 0.05 : 0, from, to - (side && rng() < 0.5 ? 1 : 0));
    const { p } = pts[to];
    if (t < 2) b.cap(ring(8, 1, p[2] + 0.03).map(([u, v, z]) => [p[0] - pts[to].d[1] * next + u * wide * 0.75, p[1] + pts[to].d[0] * next + v * wide * 0.3, z]), WATER);
    off = next;
  }
  const foot = pts[n].p; // Gischt und nasse Blöcke am Fuß
  b.cap(ring(10, wide * 1.6, Math.max(0.06, foot[2]), { cx: foot[0], cy: foot[1] }), WATER);
  if (!plain) for (let k = 0; k < 5; k++) { const a = rng() * TAU; boulder(b, [foot[0] + Math.cos(a) * wide * 1.7, foot[1] + Math.sin(a) * wide * 1.5, Math.max(0, foot[2] - 0.1)], 0.1 + rng() * 0.12, rng); }
}

/** Laubbaum: Stamm und eine unregelmäßige Krone aus Ballen. */
function broadleaf(b, [x, y, z], high, rng, plain, stuff = LEAVES) {
  const lean = (rng() - 0.5) * 0.12 * high, trunk = (r, h) => ring(5, r, z + h, { cx: x + (lean * h) / high, cy: y });
  b.loft([trunk(high * 0.05, -0.15), trunk(high * 0.03, high * 0.5)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const puff = (cx, cy, cz, r) => { const rot = rng() * 6, at = (k, h) => ring(plain ? 6 : 7, 1, cz + h * r, { rot }).map(([a, c, q]) => { const w = r * k * (0.88 + rng() * 0.24); return [cx + a * w, cy + c * w, q]; }); b.loft([at(0.35, -0.72), at(0.92, -0.3), at(1, 0.15), at(0.68, 0.62), at(0.08, 0.86)], { stuff, edge: EDGE.NONE }); };
  const r = high * 0.32;
  puff(x + lean, y, z + high * 0.68, r);
  if (plain) return;
  const a = rng() * TAU;
  for (const k of [0, 1, 2]) puff(x + lean + Math.cos(a + k * 2.1) * r * 0.72, y + Math.sin(a + k * 2.1) * r * 0.72, z + high * (0.5 + rng() * 0.12), r * (0.6 + rng() * 0.15));
}

/** Kiefer: hoher Stamm, darüber drei oder vier Schirme aus Zweigen. */
function pine(b, [x, y, z], high, rng, plain) {
  const trunk = (r, h) => ring(4, r, z + h, { cx: x, cy: y });
  b.loft([trunk(high * 0.035, -0.2), trunk(high * 0.015, high * 0.9)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const n = plain ? 2 : 4;
  for (let k = 0; k < n; k++) {
    const t = k / n, low = high * (0.24 + 0.68 * t), r = high * 0.2 * (1 - t * 0.72) * (0.9 + rng() * 0.2), rot = rng() * 6, tall = high * (plain ? 0.44 : 0.29);
    const skirt = ring(7, 1, z + low, { rot }).map(([a, c, q]) => { const w = r * (0.8 + rng() * 0.4); return [x + a * w, y + c * w, q - rng() * high * 0.03]; });
    b.loft([skirt, ring(7, r * 0.42, z + low + tall * 0.5, { cx: x, cy: y, rot }), ring(7, 0.012, z + Math.min(high, low + tall), { cx: x, cy: y, rot })], { stuff: NEEDLES, edge: EDGE.NONE });
  }
}

// ---------------------------------------------------------------------------------------------- Haus

/** Rahmen eines Baukörpers: Mitte, Richtung der Länge. put(u längs, v quer, z). */
const frameOf = ([cx, cy, cz], turn) => { const c = Math.cos(turn), s = Math.sin(turn); return (u, v, z = 0) => [cx + c * u - s * v, cy + s * u + c * v, cz + z]; };

/** Schlanker Spitzbogen als Fläche: Tür, Fenster oder Nische. at(u, h) liegt auf der Wand. */
function lancet(b, at, u, z, wide, high, stuff) {
  const w = wide / 2, s = high * 0.62;
  b.quad(at(u - w, z), at(u + w, z), at(u + w, z + s), at(u - w, z + s), stuff, EDGE.NONE).quad(at(u - w, z + s), at(u + w, z + s), at(u + w * 0.55, z + s + (high - s) * 0.62), at(u - w * 0.55, z + s + (high - s) * 0.62), stuff, EDGE.NONE);
  b.quad(at(u - w * 0.55, z + s + (high - s) * 0.62), at(u + w * 0.55, z + s + (high - s) * 0.62), at(u + 0.002, z + high), at(u - 0.002, z + high), stuff, EDGE.NONE);
}

/** Geschwungenes Walmdach: unten flach und weit überstehend, oben steil. Die Ecken der Traufe und der First laufen leicht nach oben aus. */
function sweptRoof(b, at, long, wide, z, rise, { over = 0.24, hip = 0.55, plain = false } = {}) {
  const L = long / 2, W = wide / 2, level = (l, w, h, up) => [[-l, -w, up], [-l * 0.5, -w, 0], [l * 0.5, -w, 0], [l, -w, up], [l, 0, 0], [l, w, up], [l * 0.5, w, 0], [-l * 0.5, w, 0], [-l, w, up], [-l, 0, 0]].map(([u, v, e]) => at(u, v, z + h + e));
  const eave = level(L + over, W + over, -0.05, 0.06), rings = [eave, level(L + over * 0.2, W * 0.76, rise * 0.24, 0.02), level(L - W * hip * 0.55, W * 0.38, rise * 0.62, 0), level(L - W * hip, 0.012, rise, 0.05)];
  b.loft(rings, { stuff: STUFF.ROOF, edge: EDGE.NONE });
  b.loft([level(L - 0.02, W - 0.02, -0.02, 0), eave], { stuff: STUFF.DARK, edge: EDGE.NONE }); // Schatten unter der Traufe
  if (plain) return;
  const r = L - W * hip;
  b.beam(at(-r, 0, z + rise + 0.02), at(r, 0, z + rise + 0.02), 0.05, 0.05, STUFF.STONE); // heller First
  for (const s of [-1, 1]) b.beam(at(s * r, 0, z + rise + 0.03), at(s * (r + 0.13), 0, z + rise + 0.16), 0.04, 0.04, STUFF.STONE);
}

/** Flügel des Hauses: Sockel, Wände mit Spitzbogenfenstern, geschwungenes Dach. bays: Fenster je Längsseite. */
function wing(b, mid, turn, long, wide, high, rise, { bays = 5, ends = 2, plain, hip } = {}) {
  const at = frameOf(mid, turn), L = long / 2, W = wide / 2, box = (l, w, z) => [at(-l, -w, z), at(l, -w, z), at(l, w, z), at(-l, w, z)];
  b.loft([box(L + 0.07, W + 0.07, -0.5), box(L + 0.07, W + 0.07, 0.1)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).loft([box(L, W, 0.1), box(L, W, high)], { stuff: STUFF.STONE, edge: EDGE.SIDES });
  for (const s of [-1, 1]) {
    const face = (u, z) => at(u, s * (W + 0.012), z), end = (u, z) => at(s * (L + 0.012), u, z);
    for (let i = 0; i < bays; i++) { const u = ((i + 0.5) / bays - 0.5) * long; lancet(b, face, u, 0.24, Math.min(0.24, (long / bays) * 0.42), high * 0.62, STUFF.WINDOW); if (i && !plain) b.quad(face(u - long / bays / 2 - 0.03, 0.1), face(u - long / bays / 2 + 0.03, 0.1), face(u - long / bays / 2 + 0.03, high - 0.05), face(u - long / bays / 2 - 0.03, high - 0.05), STUFF.STONE, EDGE.SIDES); }
    for (let i = 0; i < ends; i++) lancet(b, end, ((i + 0.5) / ends - 0.5) * wide * 0.9, 0.24, Math.min(0.22, (wide / ends) * 0.42), high * 0.62, STUFF.WINDOW);
  }
  sweptRoof(b, at, long, wide, high, rise, { plain, hip });
  return at;
}

/** Säulengang von a nach e mit Spitzbögen. floor: Höhe des Bodens, high: Kämpfer. */
function colonnade(b, a, e, n, floor, high, { plain, wide = 0.055 } = {}) {
  const at = (t, z) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, floor + z];
  for (let i = 0; i <= n; i++) {
    const [cx, cy] = at(i / n, 0), pole = (r, z) => ring(plain ? 4 : 6, r, floor + z, { cx, cy });
    b.loft([pole(wide * 1.5, -0.05), pole(wide, 0.06), pole(wide * 0.8, high * 0.86), pole(wide * 1.6, high)], { stuff: STUFF.STONE, edge: EDGE.NONE });
    if (i === n || plain) continue;
    const arc = [[0, 0], [0.18, 0.14], [0.5, 0.24], [0.82, 0.14], [1, 0]].map(([t, z]) => at((i + t) / n, high + z - 0.03));
    for (let k = 1; k < arc.length; k++) b.beam(arc[k - 1], arc[k], 0.06, 0.05, STUFF.STONE);
  }
  b.beam(at(0, high + 0.2), at(1, high + 0.2), 0.1, 0.07, STUFF.STONE);
}

/** Runder Turm mit offener Laube unter dem Dach. open: Höhe der Laube, 0 für keine. */
function turret(b, [x, y, z], r, high, rise, { open = 0, plain, n = 10 } = {}) {
  const at = (q, h) => ring(n, q, z + h, { cx: x, cy: y }), T = high + open;
  b.loft([at(r * 1.12, -0.5), at(r * 1.0, 0.12), at(r, 0.16), at(r * 0.94, high), at(r * 1.2, high + 0.1), at(r * 1.2, high + 0.16)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(at(r * 1.2, high + 0.16), STUFF.STONE);
  const on = (a, h) => (u, q) => [x + Math.cos(a) * r * 1.01 - Math.sin(a) * u, y + Math.sin(a) * r * 1.01 + Math.cos(a) * u, z + h + q];
  for (let k = 0; k < 4; k++) for (const h of high > 2 ? [0.5, high * 0.45, high * 0.72] : [high * 0.4]) lancet(b, on((k / 4) * TAU + h * 0.4, h), 0, 0, r * 0.36, 0.42, STUFF.WINDOW);
  if (open) {
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, p = (q, h) => ring(5, q, z + high + h, { cx: x + Math.cos(a) * r * 0.92, cy: y + Math.sin(a) * r * 0.92 }); b.loft([p(0.06, 0.12), p(0.045, open)], { stuff: STUFF.STONE, edge: EDGE.NONE }); }
    b.loft([at(r * 0.42, high + open * 0.42), at(r * 0.34, high + open * 0.62), at(r * 0.12, high + open * 0.9)], { stuff: STUFF.DARK, edge: EDGE.NONE }); // die Glocke
  }
  b.loft([at(r * 1.42, T - 0.04), at(r * 0.92, T + rise * 0.2), at(r * 0.46, T + rise * 0.52), at(r * 0.16, T + rise * 0.82), at(0.012, T + rise)], { stuff: STUFF.ROOF, edge: EDGE.NONE }).loft([at(r * 0.9, T - 0.02), at(r * 1.42, T - 0.04)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  if (!plain) b.loft([ring(4, 0.025, z + T + rise - 0.05, { cx: x, cy: y }), ring(4, 0.006, z + T + rise + 0.3, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE });
}

/** Umriss der Felsterrasse auf der Karte: [x, y, Höhe des Rands, Breite des Hangs, wie wild der Fels ist]. Im Osten läuft sie flach in die Talwiese aus. */
const ISLE = [[3650.3, 1062.4, 2.4, 1.3, 0.6], [3649.9, 1059.8, 3.1, 1.3], [3650.9, 1057.4, 3.6, 1.3], [3653.0, 1055.1, 3.7, 1.4], [3655.6, 1053.4, 3.5, 1.4], [3658.6, 1052.5, 3.1, 1.6], [3661.4, 1053.3, 2.8, 2.4], [3663.0, 1055.6, 2.4, 3.6], [3663.3, 1058.4, 2.2, 4.6], [3662.6, 1061.3, 2.2, 3.8], [3660.6, 1063.8, 2.35, 2.2], [3657.6, 1065.2, 2.45, 1.4], [3654.4, 1065.2, 2.35, 1.6, 0.5], [3651.4, 1064.4, 2.3, 2.0, 0.2]];
export const BRIDGE = { x: 3650.6, y0: 1069.7, y1: 1066.6 }; // Brücke über den südlichen Arm
const UP = 3.0, LOW = 2.3; // Boden des Hauses, Boden der Gärten

/** Der Fels unter dem Haus: Fuß, Absatz, Kante, dann Rasen bis an die Mauer der oberen Terrasse. origin: Nullpunkt des Körpers. */
function isle(origin) {
  const N = 132, noise = noiseOf(mulberry32(872)), here = from(origin), [mx, my] = here(AT), shape = ISLE.map(([x, y, h, run, wild = 1]) => [x, y, h, run, wild]);
  return new Slope(Array.from({ length: N }, (_, i) => {
    const [x, y, h, wide, wild] = smooth(shape, (i / N) * ISLE.length, true), run = wide * (1 + noise(i * 0.31, 3) * 0.16), [px, py] = here([x, y]), l = Math.hypot(px - mx, py - my), [ux, uy] = [(px - mx) / l, (py - my) / l], a = (i / N) * TAU, steep = Math.max(0, Math.min(1, (3.4 - run) / 2));
    const bump = (z) => (noise(Math.cos(a) * 4 + 20, Math.sin(a) * 4 + 20 + z * 0.5) * 0.7 + (0.5 - Math.abs(noise(Math.cos(a) * 9 + 40, Math.sin(a) * 9 + 40 + z * 0.6))) * 0.7) * (0.25 + 0.75 * steep) * wild;
    const out = (d, z, k) => { const q = l + d + bump(z) * k; return [mx + ux * q, my + uy * q, z]; };
    const soft = (t) => h * t * t * (3 - 2 * t), at = (t, cliff) => soft(t) + (cliff * h - soft(t)) * steep; // im Osten ein weicher Hang, sonst Fels
    return finer([out(run, -0.2, 0.8), out(run * 0.72, at(0.28, 0.36), 1), out(run * 0.46, at(0.54, 0.54), 1), out(run * 0.24, at(0.76, 0.8), 0.9), out(0, h, 0.7), out(-0.5, h + 0.02, 0.3), out(-1.3, h * 0.35 + LOW * 0.65, 0)], 2);
  }), true);
}
/** Stelle u auf dem Fels, die dem Kartenpunkt am nächsten liegt. */
const nearU = ({ rows }, [px, py]) => rows.reduce((m, r, i) => { const d = Math.hypot(r[2][0] - px, r[2][1] - py); return d < m[0] ? [d, i / rows.length] : m; }, [Infinity, 0])[1];

export function buildRivendell(plain = false) {
  const b = new Solid(), rng = mulberry32(2509), tuft = noiseOf(mulberry32(37)), cliff = isle(AT).draw(b, (j, i, flat) => (j > 7 || flat + tuft(i * 0.16, j * 0.4) * 0.16 > 0.74 ? STUFF.GREEN : STUFF.ROCK), 1.4), { rows } = cliff, N = rows.length;
  const inner = rows.map((r) => r.at(-1)); // Gartenboden
  for (let i = 0; i < N; i++) { const p = inner[i], q = inner[(i + 1) % N], k = 0.55; b.quad(p, q, [q[0] * k, q[1] * k, LOW], [p[0] * k, p[1] * k, LOW], STUFF.GREEN, EDGE.NONE); }

  // Obere Terrasse mit Stützmauer und Brüstung, zwei Treppen in die Gärten
  const deck = [[-3.9, -1.6], [-3.3, -3.6], [-1.2, -4.5], [1.4, -4.7], [3.2, -4.1], [3.6, -2.6], [3.1, -1.0], [3.1, 1.0], [3.9, 1.7], [3.9, 3.2], [2.2, 3.8], [-1.0, 3.7], [-3.0, 2.9], [-3.9, 1.0]], lift = (k, z) => deck.map(([x, y]) => [x * k, y * k, z]);
  b.loft([lift(1.03, LOW - 0.6), lift(1, UP)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).cap(lift(1, UP), STUFF.GREEN);
  if (!plain) b.loft([lift(1, UP), lift(1, UP + 0.13), lift(0.98, UP + 0.13), lift(0.98, UP)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  const stairs = ([x, y], [dx, dy], wide) => { const n = plain ? 3 : 6; for (let i = 0; i < n; i++) b.box([x + dx * (0.1 + i * 0.16), y + dy * (0.1 + i * 0.16), LOW - 0.2], Math.atan2(dy, dx), wide, 0.17, 0.2 + (UP - LOW) * (1 - (i + 0.5) / n) + 0.04, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }); };
  stairs([3.08, 0], [1, 0], 1.0); stairs([-1.6, 3.6], [0, 1], 0.8);

  // Das Haus: große Halle von Norden nach Süden, Halle des Feuers nach Westen, zwei Flügel um den Hof im Osten
  wing(b, [-0.2, -0.5, UP], Math.PI / 2, 5.0, 1.5, 1.2, 0.95, { bays: 7, plain });
  wing(b, [-2.05, -0.3, UP], 0.06, 2.9, 1.35, 0.95, 0.8, { bays: 4, plain });
  wing(b, [1.3, 2.35, UP], -0.05, 3.4, 1.25, 0.9, 0.72, { bays: 5, plain });
  wing(b, [1.45, -3.3, UP], 0.12, 2.7, 1.2, 0.85, 0.7, { bays: 4, plain });
  wing(b, [-1.9, 2.0, UP], 0.5, 1.9, 1.1, 0.75, 0.62, { bays: 3, plain });
  turret(b, [-1.05, -2.35, UP], 0.4, 2.35, 0.95, { open: 0.55, plain }); // Glockenturm
  turret(b, [-0.55, 2.65, UP], 0.42, 1.45, 0.75, { plain });
  // Veranda nach Osten: Säulengang vor der Halle, das Pultdach lehnt an der Wand
  const porch = 1.32;
  colonnade(b, [porch, -2.5], [porch, 1.6], 8, UP, 0.62, { plain });
  for (const [z, stuff] of [[0, STUFF.DARK], [0.04, STUFF.ROOF]]) b.quad([porch + 0.2, -2.62, UP + 0.84 + z], [porch + 0.2, 1.72, UP + 0.84 + z], [0.5, 1.72, UP + 1.16 + z], [0.5, -2.62, UP + 1.16 + z], stuff, EDGE.NONE);
  // Laubengang im Süden über dem Fluss
  colonnade(b, [-0.2, 3.55], [3.5, 3.05], 7, UP, 0.5, { plain, wide: 0.045 });
  b.quad([-0.2, 3.7, UP + 0.72], [3.55, 3.2, UP + 0.72], [3.1, 2.85, UP + 0.95], [-0.3, 3.05, UP + 0.95], STUFF.ROOF, EDGE.NONE);

  // Ratsrund auf der Ostterrasse: Säulenkranz ohne Dach, Sitze, in der Mitte der Stein
  const [rx, ry] = COUNCIL, round = (r, z) => ring(20, r, z, { cx: rx, cy: ry });
  b.loft([round(1.2, LOW - 0.6), round(1.16, LOW + 0.1)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).cap(round(1.16, LOW + 0.1), STUFF.STONE);
  for (let k = 0; k < 9; k++) {
    const a = 0.0 + ((k - 4) / 9) * TAU * 0.86, [x, y] = [rx + Math.cos(a) * 1.0, ry + Math.sin(a) * 1.0], p = (r, z) => ring(5, r, LOW + 0.1 + z, { cx: x, cy: y });
    b.loft([p(0.07, 0), p(0.045, 0.08), p(0.035, 0.62), p(0.07, 0.7)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(p(0.07, 0.7), STUFF.STONE);
    if (k) { const o = ((k - 5) / 9) * TAU * 0.86; b.beam([rx + Math.cos(o) * 1.0, ry + Math.sin(o) * 1.0, LOW + 0.8], [x, y, LOW + 0.8], 0.08, 0.06, STUFF.STONE); }
    if (!plain) b.box([rx + Math.cos(a) * 0.68, ry + Math.sin(a) * 0.68, LOW + 0.1], a, 0.17, 0.12, 0.13, { stuff: STUFF.STONE, edge: EDGE.NONE });
  }
  b.box([rx, ry, LOW + 0.1], 0.4, 0.26, 0.26, 0.2, { stuff: STUFF.STONE });

  // Laternen, wo der Bach aus dem Garten über die Südkante fällt
  for (const [dx, dy] of LANTERNS) {
    const p = (r, z) => ring(5, r, LOW + z, { cx: dx, cy: dy });
    b.loft([p(0.05, -0.2), p(0.025, 0.62)], { stuff: STUFF.STONE, edge: EDGE.NONE }).loft([p(0.03, 0.62), p(0.08, 0.7), p(0.07, 0.84)], { stuff: STUFF.WINDOW, edge: EDGE.NONE }).loft([p(0.11, 0.84), p(0.01, 0.98)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  }

  // Bäume: Laub um das Haus, hinter ihm zum Fluss hin dichter
  const grove = [[-4.9, -0.4, 1.7], [-4.7, 1.6, 1.5], [-4.3, -2.6, 1.9], [-3.4, -4.5, 1.8], [-1.9, -5.3, 1.6], [0.2, -5.7, 1.5], [2.4, -5.8, 1.6], [4.3, -4.9, 1.5], [5.6, -3.2, 1.3], [-4.0, 3.2, 1.3], [5.7, 3.1, 1.4], [4.6, 4.3, 1.2], [2.3, 4.75, 1.0]];
  for (const [x, y, h] of grove) { const r = Math.hypot(x, y); broadleaf(b, [x, y, r > 5 ? LOW + 0.1 : LOW], h * (0.9 + rng() * 0.2), rng, plain); }
  if (!plain) for (const [x, y] of [[3.6, -2.0], [4.4, -2.7], [4.9, 2.2], [3.9, 4.0], [0.6, 4.4], [1.4, 4.5], [-0.6, 4.3], [-3.0, 3.7], [-3.7, 2.4], [5.6, -1.0], [-5.0, 0.6], [3.4, -4.9], [-0.9, -5.0]]) shrub(b, [x, y, LOW], 0.13 + rng() * 0.09, rng);
  return b;
}
const COUNCIL = [4.6, 0.55], LANTERNS = [[-3.2, 4.6], [-1.75, 4.95]];

// ---------------------------------------------------------------------------------------------- Tal

/** Querschnitt vom Fuß zur Kante [Weg, Höhe]: zwei Steilstufen, dazwischen ein bewachsener Absatz. */
const CLIFF = [[0, -0.05], [0.10, 0.20], [0.20, 0.42], [0.34, 0.52], [0.50, 0.58], [0.60, 0.76], [0.74, 0.92], [1, 1]], EDGE_AT = 0.7; // v der Kante
/**
 * Talwand aus Stützstellen: Fuß am Wasser, Kante, Rücken (alle auf der Karte), Höhe der Kante, Höhe am Rücken. Rippen und
 * Rinnen laufen unregelmäßig den Fels hinab, wild sagt wie stark. gullies: x am Fuß, dort hat ein Fall sein Bett ausgewaschen.
 */
function wall(points, n, rng, fine, gullies = []) {
  const here = from(VALLEY.at), noise = noiseOf(rng), flat = points.map(({ foot, edge, back, h, low = -0.2, wild = 1 }) => [...here(foot), ...here(edge), ...here(back), h, low, wild]), far = [];
  let way = 0;
  for (let i = 0; i <= n; i++) { const p = smooth(flat, (i / n) * (flat.length - 1)); if (i) way += Math.hypot(p[0] - far.at(-1).p[0], p[1] - far.at(-1).p[1]); far.push({ p, way }); }
  return new Slope(far.map(({ p: [fx, fy, ex, ey, bx, by, h, low, wild], way: s }) => {
    const bed = Math.max(0, ...gullies.map((x) => Math.exp(-(((fx + VALLEY.at[0] - x) / 0.62) ** 2)))), deep = Math.hypot(ex - fx, ey - fy) || 1, rib = (z) => bed * 0.55 + (1 - bed) * (noise(s * 0.62 + z * 0.3, z * 0.6) * 0.8 + (0.5 - Math.abs(noise(s * 1.25 + 9, z * 0.7 + 5))) * 0.75 + noise(s * 2.9 + 3, z + 9) * 0.16) * wild, high = h * (1 + noise(s * 0.33, 40) * 0.2 * wild + noise(s * 1.1, 50) * 0.07 * wild);
    const front = CLIFF.map(([t, z], j) => { const q = t + (rib(j * 0.45) * [0.35, 0.8, 1, 1.1, 1, 1, 0.8, 0.6][j]) / deep; return [fx + (ex - fx) * q, fy + (ey - fy) * q, z * high + (j > 2 && j < 5 ? noise(s * 0.7, 30) * 0.08 * high * wild * (1 - bed) : 0)]; });
    const [tx, ty] = front.at(-1), top = [0.25, 0.5, 0.75].map((t, j) => [tx + (bx - tx) * t, ty + (by - ty) * t, high + (low - high) * t ** 1.4 + noise(s * 0.6, 20 + j * 0.8) * 0.1 * high * wild]);
    return finer([...front, ...top, [bx, by, low]], fine);
  }));
}

/** Nord- und Westseite: vom Ausgang des Tals am Wasser entlang bis zur Schlucht im Osten. Der Rücken liegt im Gelände. */
const NORTH = [
  { foot: [3633.8, 1064.6], edge: [3633.2, 1063.6], back: [3631.4, 1061.8], h: 0.1 },
  { foot: [3638.4, 1063.8], edge: [3636.4, 1061.2], back: [3633.0, 1057.8], h: 1.7 },
  { foot: [3642.8, 1061.4], edge: [3639.8, 1058.0], back: [3634.8, 1052.8], h: 3.5 },
  { foot: [3645.7, 1057.2], edge: [3642.6, 1053.4], back: [3638.2, 1046.4], h: 4.8, low: 0.6 },
  { foot: [3649.0, 1053.5], edge: [3646.4, 1049.4], back: [3644.2, 1042.0], h: 5.8, low: 3.0 },
  { foot: [3653.3, 1050.6], edge: [3651.4, 1046.4], back: [3650.4, 1039.6], h: 6.3, low: 1.6 },
  { foot: [3657.7, 1048.6], edge: [3656.8, 1044.4], back: [3656.6, 1038.4], h: 6.5, low: 6.0 },
  { foot: [3662.4, 1047.7], edge: [3662.0, 1043.9], back: [3662.0, 1038.8], h: 5.4, low: 7.0 },
  { foot: [3666.8, 1047.6], edge: [3666.6, 1045.0], back: [3666.6, 1040.6], h: 2.8, low: 4.4 },
  { foot: [3671.0, 1047.3], edge: [3671.0, 1046.0], back: [3671.0, 1044.0], h: 0.8, low: 2.0 },
];
const FALLS = [[3650.2, 0.42], [3659.4, 0.3]]; // Wasserfälle der Nordwand: x am Fuß, Breite
/** Südseite: ein Felsrücken, der von Osten aus den Bergen kommt und nach Westen ausläuft. Hier liegt der Rand, über den man kommt. */
const SOUTH = [
  { foot: [3634.6, 1070.8], edge: [3634.8, 1071.4], back: [3635.2, 1072.6], h: 0.1 },
  { foot: [3638.8, 1068.6], edge: [3639.0, 1071.6], back: [3639.2, 1074.6], h: 1.2 },
  { foot: [3643.2, 1068.6], edge: [3643.0, 1072.8], back: [3642.8, 1077.4], h: 2.2, wild: 0.4 },
  { foot: [3647.2, 1069.4], edge: [3647.2, 1073.8], back: [3647.0, 1078.8], h: 2.7, wild: 0.25 },
  { foot: [3651.4, 1069.6], edge: [3651.6, 1074.2], back: [3652.0, 1079.8], h: 3.1, wild: 0.25 },
  { foot: [3655.6, 1069.6], edge: [3656.0, 1074.2], back: [3656.8, 1079.6], h: 3.6, low: 0.8, wild: 0.7 },
  { foot: [3659.8, 1069.5], edge: [3660.6, 1073.6], back: [3662.0, 1078.2], h: 3.5, low: 1.6 },
  { foot: [3664.0, 1069.8], edge: [3665.0, 1073.2], back: [3666.6, 1076.4], h: 2.6, low: 2.2 },
  { foot: [3668.4, 1071.4], edge: [3669.0, 1073.2], back: [3670.2, 1075.4], h: 1.6, low: 3.4 },
  { foot: [3672.4, 1072.2], edge: [3672.8, 1073.0], back: [3673.4, 1074.4], h: 0.4, low: 2.4 },
];

/** Stelle u einer Talwand, deren Fuß bei x auf der Karte liegt. */
const uAt = (slope, x) => { let best = 0, d = Infinity; for (let i = 0; i <= 300; i++) { const q = Math.abs(slope.at(i / 300, 0.05)[0] - x + VALLEY.at[0]); if (q < d) { d = q; best = i / 300; } } return best; };

export function buildValley(plain = false) {
  const b = new Solid(), rng = mulberry32(1937), here = from(VALLEY.at);
  const patch = noiseOf(mulberry32(411)), per = plain ? 1 : 2, green = (j, i, flat) => (j < per || j >= 10 * per ? false : j >= 7 * per ? flat > 0.5 : flat + patch(i * 0.08 * per, (j / per) * 0.6) * 0.14 > 0.76) ? STUFF.GREEN : STUFF.ROCK; // oben und auf Absätzen wächst es
  const north = wall(NORTH, plain ? 70 : 170, rng, plain ? 1 : 2, FALLS.map(([x]) => x)).draw(b, green), south = wall(SOUTH, plain ? 60 : 150, rng, plain ? 1 : 2).draw(b, green);
  // Wasserfälle: zwei von der Nordwand, dazu der Bach aus dem Garten über die Südkante der Terrasse
  for (const [x, w] of FALLS) cascade(b, north, uAt(north, x), [0.69, 0.02], w, rng, plain);
  const garden = isle(VALLEY.at);
  cascade(b, garden, nearU(garden, here([3653.8, 1066.4])), [0.72, 0.03], 0.26, rng, plain);
  // Von der Brücke in zwei Kehren hinauf in den Garten, im Osten ein Weg durch die Wiese ins obere Tal
  const u0 = nearU(garden, here([BRIDGE.x, 1066.0])), u1 = nearU(garden, here([3652.9, 1066.4])), side = Math.sign(u1 - u0), east = nearU(garden, here([3666.6, 1060.6]));
  terracePath(b, garden, [[u0, 0.04], [u1, 0.22], [u1 + side * 0.003, 0.28], [u0 - side * 0.03, 0.46], [u0 - side * 0.03, 0.53], [u0 + (u1 - u0) * 0.3, 0.95]], 0.32, { plain });
  terracePath(b, garden, [[east + 0.012, 0], [east - 0.012, 0.35], [east, 0.7], [east, 0.95]], 0.3, { plain });
  const [px, py] = here([3654.1, 1068.1]); // Stromschnelle, wo der Bach mündet
  for (const [x, y, q] of [[-0.9, -0.05, 0.34], [-0.1, 0.12, 0.4], [0.75, -0.1, 0.36], [1.4, 0.1, 0.25]]) b.cap(ring(8, 1, 0.05).map(([u, v, z]) => [px + x + u * q, py + y + v * q * 0.36, z]), WATER);
  for (const [x, y, q] of [[-1.3, -0.3, 0.2], [-0.5, 0.35, 0.16], [0.3, -0.35, 0.22], [0.9, 0.25, 0.18], [1.5, -0.2, 0.2], [0.1, 0.05, 0.12]]) boulder(b, [px + x, py + y, 0], q, rng);
  // Der Pfad: über den Rand im Süden, in vier Kehren zur Brücke hinab
  const uOf = (x) => uAt(south, x);
  const a = uOf(3643.4), m = uOf(3646.4), c = uOf(3650.6), e = uOf(3654.2);
  terracePath(b, south, [[a, 0.995], [a, 0.86], [a + (m - a) * 0.3, 0.74], [m, 0.66], [e, 0.53], [e + 0.012, 0.48], [m, 0.31], [m - 0.012, 0.25], [c, 0.07]], 0.4, { plain });
  // Brücke: ein schmaler Bogen ohne Geländer, ein Pferd breit
  const [bx, y0] = here([BRIDGE.x, BRIDGE.y0]), y1 = here([0, BRIDGE.y1])[1], n = plain ? 6 : 12, W = 0.24, top = (t) => 0.45 + 0.42 * Math.sin(t * Math.PI), low = (t) => Math.max(-0.1, top(t) - 0.12 - 0.62 * Math.abs(t * 2 - 1) ** 2.6), at = (t, s, z) => [bx + s * W, y0 + (y1 - y0) * t, z];
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n];
    for (const s of [-1, 1]) b.quad(at(t0, s, low(t0)), at(t1, s, low(t1)), at(t1, s, top(t1)), at(t0, s, top(t0)), TRACK, EDGE.ENDS);
    b.quad(at(t0, -1, top(t0)), at(t1, -1, top(t1)), at(t1, 1, top(t1)), at(t0, 1, top(t0)), TRACK, EDGE.NONE).quad(at(t0, -1, low(t0)), at(t1, -1, low(t1)), at(t1, 1, low(t1)), at(t0, 1, low(t0)), STUFF.DARK, EDGE.NONE);
  }
  for (const [t, s] of [[0, 1], [1, -1]]) b.box([bx, y0 + (y1 - y0) * t + s * 0.22, -0.2], Math.PI / 2, 0.62, 0.55, 0.64, { stuff: TRACK, edge: EDGE.ALL }); // Widerlager

  // Kiefern auf den Rändern, Buchen und Eichen am Hang und unten am Wasser
  const onPath = (p) => Math.hypot(p[0] - here([3643.4, 0])[0], p[1] - here([0, 1075.4])[1]) < 1.6;
  const plant = (slope, count, [v0, v1], make, [h0, h1], skip = () => false) => { for (let k = 0; k < count; k++) { const u = 0.03 + rng() * 0.94, v = v0 + rng() * (v1 - v0), p = slope.at(u, v), h = h0 + rng() * (h1 - h0); if (skip(u, v, p) || p[2] < 0.05) continue; make(b, p, h, rng, plain); } };
  const falls = (u) => FALLS.some(([x]) => Math.abs(north.at(u, 0.05)[0] + VALLEY.at[0] - x) < 0.8), k = plain ? 0.6 : 1;
  plant(north, 74 * k, [0.68, 0.97], pine, [1.1, 1.9], falls);
  plant(north, 26 * k, [0.24, 0.4], broadleaf, [0.8, 1.2], falls);
  plant(south, 50 * k, [0.68, 0.97], pine, [1.0, 1.7], (u, v, p) => onPath(p) || Math.abs(u - a) < 0.05);
  plant(south, 22 * k, [0.08, 0.42], broadleaf, [0.8, 1.3], (u) => u > a - 0.03 && u < e + 0.03);
  for (const [x, y, h] of [[3646.2, 1062.6, 1.5], [3647.4, 1064.6, 1.4], [3647.6, 1061.0, 1.3], [3665.8, 1064.2, 1.5], [3667.4, 1062.6, 1.3], [3666.2, 1053.4, 1.4], [3668.2, 1055.0, 1.5], [3659.8, 1066.4, 1.2], [3662.6, 1065.8, 1.3], [3641.4, 1067.4, 1.2]]) broadleaf(b, [...here([x, y]), 0], h, rng, plain);
  if (!plain) for (let i = 0; i < 46; i++) { const s = i % 2 ? north : south, p = s.at(0.04 + rng() * 0.92, 0.015 + rng() * 0.05); boulder(b, [p[0], p[1], 0], 0.12 + rng() * 0.22, rng); } // Blöcke am Ufer
  return b;
}
