/**
 * Der Erebor als Körper (solid_erebor.js). Der Berg steht schon im Gelände, hier kommt nur, was Zwerge hineingehauen haben: das
 * Haustor im Talschluss, der Vorplatz mit der Rinne des Eilend, zwei Wehrgänge höher am Hang (buildErebor) und der verfallene
 * Wachposten auf dem Rabenberg (buildRavenhill). Es ist die Zeit Dáins: heller neuer Stein neben alten, vom Drachen
 * geschwärzten Stücken. Maße in Daten-Pixeln um den Ort aus orte/wilderland.js, Höhen über der Ebene.
 *
 * Stoffe: STONE neuer Stein, ROOF alter geschwärzter Stein, WALL Pflaster, ROCK der Fels des Bergs.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { dice, frameAt, opening, rubble, steps, wallRun } from "./solid_parts.js";
import { Slope, boulder, noiseOf, ribbon } from "./solid_slope.js";

const NEW = STUFF.STONE, OLD = STUFF.ROOF, PAVE = STUFF.WALL;
/** Die Bergflanke über dem Tor: so weit südlich vom Tor (nach Norden negativ) liegt das Gelände in der Höhe 0, 1, 2 ... bei x = -4.5, -3.5 ... 4.5. */
const FLANK = [
  [3.10, 2.46, 1.22, 0.38, -0.44, -0.42, 0.44, 3.10, 3.10, 3.10],
  [2.30, 1.40, 0.50, -0.42, -0.70, -0.68, -0.20, 1.30, 3.10, 3.10],
  [1.32, 0.54, -0.10, -0.86, -1.20, -1.16, -0.74, 0.18, 3.10, 3.10],
  [0.68, 0.14, -0.58, -1.30, -1.54, -1.52, -1.14, -0.44, 1.12, 3.10],
  [0.28, -0.26, -0.96, -1.58, -1.78, -1.76, -1.50, -0.78, 0.38, 3.10],
  [-0.06, -0.58, -1.32, -1.80, -2.00, -1.98, -1.74, -1.12, -0.10, 0.98],
  [-0.42, -0.86, -1.58, -2.02, -2.24, -2.22, -1.98, -1.44, -0.54, 0.42],
  [-0.66, -1.12, -1.80, -2.24, -2.46, -2.44, -2.24, -1.70, -0.90, -0.04],
  [-0.90, -1.40, -2.02, -2.46, -2.64, -2.64, -2.46, -1.96, -1.28, -0.52],
  [-1.14, -1.62, -2.26, -2.62, -2.80, -2.82, -2.66, -2.24, -1.60, -1.08],
  [-1.38, -1.84, -2.46, -2.80, -2.98, -3.00, -2.84, -2.48, -1.90, -1.56],
  [-1.60, -2.06, -2.64, -2.96, -3.16, -3.18, -3.04, -2.70, -2.20, -1.94],
  [-1.82, -2.28, -2.82, -3.14, -3.34, -3.38, -3.22, -2.90, -2.48, -2.30],
  [-2.04, -2.50, -3.00, -3.32, -3.50, -3.54, -3.42, -3.12, -2.74, -2.64],
  [-2.26, -2.70, -3.16, -3.48, -3.66, -3.70, -3.60, -3.34, -3.00, -2.96],
];
const flank = (x, z) => {
  const pick = (row, u) => { const i = Math.max(0, Math.min(8, Math.floor(u))), f = Math.max(0, Math.min(1, u - i)); return row[i] + (row[i + 1] - row[i]) * f; };
  const h = Math.max(0, Math.min(13.99, z)), k = Math.floor(h), u = x + 4.5;
  return pick(FLANK[k], u) + (pick(FLANK[k + 1], u) - pick(FLANK[k], u)) * (h - k);
};

const SILL = 0.8, WIDE = 2.3, TOP = SILL + 4.15; // Höhe der Schwelle, halbe Breite und Oberkante des behauenen Rahmens
const OUT = 0.36, at = frameAt([0, OUT, 0], Math.PI / 2); // put(u nach Westen, v nach vorn, z). Das Tor steht so weit vor dem Hang, dass das Gelände nicht in den Bogen ragt
/** Kantiger Zwergenbogen: halbe Breite w, Höhe h. */
const arch = (w, h, z = SILL) => [[-w, 0], [-w, 0.56 * h], [-0.62 * w, 0.86 * h], [-0.24 * w, h], [0.24 * w, h], [0.62 * w, 0.86 * h], [w, 0.56 * h], [w, 0]].map(([u, q]) => [u, z + q]);
const face = (b, v, pts, stuff) => { for (let i = 1; i + 1 < pts.length; i++) { const [p, q, r] = [pts[0], pts[i], pts[i + 1]].map(([u, z]) => at(u, v, z)); b.quad(p, q, r, lerp3(p, r, 0.01), stuff, EDGE.NONE); } };
/** Quader vor der Wand: Mitte u, von v0 bis v1, von z0 bis z1. */
const block = (b, u, wide, v0, v1, z0, z1, stuff = NEW, edge = EDGE.ALL) => b.box(at(u, (v0 + v1) / 2, z0), Math.PI / 2, wide, v1 - v0, z1 - z0, { stuff, edge });

/** Das Haustor: Rahmen, vier zurückgesetzte Bögen, Pfeiler, Fries. */
function gate(b, plain) {
  const edge = plain ? EDGE.NONE : EDGE.ALL, rings = plain ? [[1.5, 3.25], [0.95, 2.55]] : [[1.52, 3.3], [1.32, 3.02], [1.13, 2.76], [0.95, 2.5]], deep = plain ? 0.58 : 0.195;
  const rim = [[-WIDE, 0], [-WIDE, SILL + 1.9], [-WIDE, TOP], [-0.6, TOP], [0.6, TOP], [WIDE, TOP], [WIDE, SILL + 1.9], [WIDE, 0]];
  const first = arch(...rings[0]);
  for (let i = 0; i + 1 < rim.length; i++) b.quad(at(rim[i][0], 0, rim[i][1]), at(rim[i + 1][0], 0, rim[i + 1][1]), at(first[i + 1][0], 0, first[i + 1][1]), at(first[i][0], 0, first[i][1]), NEW, EDGE.NONE);
  rings.forEach(([w, h], k) => { // Laibung nach hinten, dann die Stirn des nächsten Bogens. Der dritte Bogen ist noch der alte
    const out = arch(w, h), v = -k * deep, stuff = k === 2 ? OLD : NEW, next = rings[k + 1] && arch(...rings[k + 1]);
    for (let i = 0; i + 1 < out.length; i++) {
      const [p, q] = [out[i], out[i + 1]], back = next ? v - deep : v - 0.06;
      b.quad(at(p[0], v, p[1]), at(q[0], v, q[1]), at(q[0], back, q[1]), at(p[0], back, p[1]), next ? stuff : OLD, next ? edge && EDGE.SIDES : EDGE.NONE);
      if (next) b.quad(at(p[0], back, p[1]), at(q[0], back, q[1]), at(next[i + 1][0], back, next[i + 1][1]), at(next[i][0], back, next[i][1]), k === 1 ? OLD : NEW, plain ? EDGE.NONE : EDGE.ENDS);
    }
  });
  const inner = -(rings.length - 1) * deep;
  face(b, inner - 0.05, arch(0.95, 2.5), STUFF.DARK);
  face(b, inner - 0.03, arch(0.32, 1.45), STUFF.WINDOW); // Licht aus der Halle, bei Tag dunkel
  for (const s of [-1, 1]) { // breite Pfeiler in drei Absätzen, der westliche steht auf dem alten Fuß
    block(b, s * 1.92, 0.76, -0.1, 0.42, 0, SILL + 0.7, s > 0 ? OLD : NEW, edge);
    block(b, s * 1.92, 0.62, -0.1, 0.32, SILL + 0.7, SILL + 2.35, NEW, edge);
    block(b, s * 1.92, 0.5, -0.1, 0.24, SILL + 2.35, SILL + 3.3, NEW, edge);
  }
  block(b, 0, WIDE * 2 + 0.05, -0.1, 0.34, SILL + 3.3, SILL + 3.48, NEW, edge);
  block(b, 0, WIDE * 2 - 0.1, -0.1, 0.2, SILL + 3.48, SILL + 3.96, NEW, EDGE.NONE);
  block(b, 0, WIDE * 2 + 0.15, -0.1, 0.42, SILL + 3.96, TOP + 0.05, NEW, edge);
  if (plain) return;
  const v = 0.215, mid = SILL + 3.72, n = 9, step = (WIDE * 2 - 0.3) / n; // Fries: Rauten, dazwischen Winkel
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * step, half = step * 0.42;
    b.quad(at(u, v, mid - 0.18), at(u + half, v, mid), at(u, v, mid + 0.18), at(u - half, v, mid), OLD, EDGE.NONE);
    b.quad(at(u, v + 0.02, mid - 0.08), at(u + half * 0.45, v + 0.02, mid), at(u, v + 0.02, mid + 0.08), at(u - half * 0.45, v + 0.02, mid), NEW, EDGE.NONE);
  }
  for (const s of [-1, 1]) for (const [z, k] of [[SILL + 1.0, 1], [SILL + 1.65, 1]]) { // Winkelbänder auf den Pfeilern
    const u = s * 1.92; for (const e of [-1, 1]) b.quad(at(u, 0.335, z), at(u + e * 0.24 * k, 0.335, z + 0.22), at(u + e * 0.24 * k, 0.335, z + 0.31), at(u, 0.335, z + 0.1), OLD, EDGE.NONE);
  }
}

/** Fels im Licht einer steilen Wand: Sonst läge der Grat über dem Tor als helle, glatte Haube vor dem streifigen Berg. Die Rinnen wechseln in Breite und Lauf. */
function crag(b, draw, noise) {
  const first = b.data.length, face = 6 * STRIDE; draw();
  for (let f = first; f < b.data.length; f += face) {
    let x = 0, z = 0; for (let o = f; o < f + face; o += STRIDE) { x += b.data[o] / 6; z += b.data[o + 2] / 6; }
    const u = x + noise(x * 0.7, z * 0.6 + 5) * 0.5, lean = noise(u * 2.1 + 40, z * 0.18) * 1.1 + noise(u * 4.6, z * 0.35 + 80) * 0.7 - 0.3;
    for (let o = f; o < f + face; o += STRIDE) { const n = [b.data[o + 3] * 1.3 + lean, b.data[o + 4], b.data[o + 5] * 0.36], l = Math.hypot(...n) || 1; for (let c = 0; c < 3; c++) b.data[o + 3 + c] = n[c] / l; }
  }
}

/** Roher Fels rings um den Rahmen. Er liegt am Tor vor dem behauenen Stein und taucht nach außen unter das Gelände. */
function rock(b, rng, plain) {
  const noise = noiseOf(rng);
  const skin = (x, z) => { // Rippen und Rinnen laufen wie am Berg die Wand hinab
    const dz = Math.max(0, z - TOP), dx = Math.max(0, Math.abs(x) - WIDE * (1 - 0.24 * dz)), // nach oben schmaler: ein Grat, keine Haube
       away = Math.hypot(dx / 1.7, dz / 2.1), t = Math.max(0, 1 - away), near = t * t * (3 - 2 * t);
    const rib = (0.4 - Math.abs(noise(x * 1.7 + 7, z * 0.2))) * 0.95 + noise(x * 3.4, z * 0.4 + 30) * 0.26 + noise(x * 0.8, z * 0.9 + 60) * 0.18, hill = flank(x, z) - 0.42;
    return [x, hill + (Math.max(hill, OUT + 0.12) - hill) * near + rib * (0.5 + 0.5 * near), z];
  };
  const meadow = (x, z) => (Math.abs(x) > WIDE + 0.45 && z < 1.8 + noise(x * 1.1, 90) * 1.4 + (Math.abs(x) - WIDE) * 0.9 ? STUFF.GREEN : STUFF.ROCK); // unten Gras, wie am Hang daneben
  const cols = plain ? 5 : 13, side = plain ? 3 : 9;
  for (const s of [-1, 1]) {
    let rows = Array.from({ length: side + 1 }, (_, i) => Array.from({ length: cols }, (_, j) => { const z = -0.1 + ((TOP + 0.4) * j) / (cols - 1), rim = WIDE - 0.12 + noise(z * 1.3, s * 9) * 0.2; return skin(s * (rim + (i / side) ** 1.2 * 2), z); }));
    rows.unshift(rows[0].map(([x, , z]) => [x, OUT - 0.15, z])); // Kante zum behauenen Stein
    if (s < 0) rows = rows.reverse();
    crag(b, () => new Slope(rows).draw(b, (k, n) => meadow(rows[n][k][0], rows[n][k][2])), noise);
  }
  // Über dem Tor springt der Fels in groben Bänken zum Berg zurück: steile Stirn, schmaler Absatz, wieder eine Stirn
  const wide = plain ? 6 : 15, banks = plain ? 2 : 4, brow = [];
  for (let i = 0; i <= wide; i++) {
    const x = -3.25 + (6.5 * i) / wide + (i % wide ? noise(i * 3.7, 20) * 0.3 : 0), slope = Math.max(0, Math.abs(x) - WIDE + 0.2), col = [[x, OUT - 0.2, TOP]];
    let y = Math.min(OUT + 0.3 + noise(x * 1.3, 44) * 0.12, OUT + 0.3 - slope * 1.1), z = TOP + 0.03 - slope * 0.5;
    col.push([x, y, z]);
    for (let k = 0; k < banks; k++) {
      const up = (2.55 / banks) * (1 + noise(x * 1.5 + k * 9, k * 7) * 0.55), back = ((OUT + 3) / banks) * (1 + noise(x * 1.5 + k * 5, k * 11 + 3) * 0.6);
      z += up; y -= 0.1; col.push([x + noise(x + k, 77) * 0.1, y, z]); y -= back; z += 0.08; col.push([x + noise(x + k, 99) * 0.1, y, z]);
    }
    brow.push(col);
  }
  for (let i = 0; i < wide; i++) for (let j = 0; j + 1 < brow[0].length; j++) b.quad(brow[i][j], brow[i + 1][j], brow[i + 1][j + 1], brow[i][j + 1], STUFF.ROCK, EDGE.NONE);
  if (plain) return;
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (2.2 + rng() * 1.1), y = Math.max(flank(x, 0.3), 0.6) + 0.1 + rng() * 1.1; boulder(b, [x, y, 0.05], 0.1 + rng() * 0.2, rng); }
}

/** Steinplatten: Jede liegt eine Spur anders im Licht, sonst zögen sich Federstriche quer über den ganzen Platz. */
function slab(b, pts, rng) {
  const first = b.data.length, a = rng() * 6.283, tilt = 0.03 + rng() * 0.05;
  b.quad(...pts, PAVE, EDGE.NONE);
  for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = Math.cos(a) * tilt; b.data[o + 4] = Math.sin(a) * tilt; b.data[o + 5] = 1; }
}

/** Lauf des Wassers aus dem Tor [x, y], halbe Breite. Unter der Kante beginnt der Bach der Karte. */
const GUTTER = [[0, -0.3, 0.2], [0, 0.55, 0.2], [-0.16, 1.5, 0.2], [-0.62, 2.5, 0.18], [-0.74, 3.16, 0.17]];
const FRONT = 3.1, POOL = [-0.79, 3.52]; // Vorderkante des Platzes, Becken unter dem Überlauf
const water = (b, pts, shore) => { let first = b.data.length; b.quad(...pts, STUFF.WATER, EDGE.NONE); for (const k of [0, 1, 2, 0, 2, 3]) { b.data[first + 6] = shore[k]; b.data[first + 7] = 0; first += 12; } };

/** Vorplatz mit Brustwehr, Rinne, Becken, Treppe und dem Anfang der Straße nach Thal. */
function court(b, rng, plain) {
  const half = 2.15, cut = 0.75, skirt = -0.5, level = SILL, edge = plain ? EDGE.NONE : EDGE.ENDS;
  const outline = [[-half, 0.1], [-half, FRONT - cut], [-half + cut, FRONT], [half - cut, FRONT], [half, FRONT - cut], [half, 0.1]];
  const inTo = (x, y) => { const k = GUTTER.findIndex((p) => p[1] >= y), [a, c] = [GUTTER[Math.max(0, k - 1)], GUTTER[Math.max(1, k)]], t = (y - a[1]) / (c[1] - a[1] || 1); return [a[0] + (c[0] - a[0]) * t, a[2] + (c[2] - a[2]) * t][x]; };
  const edgeX = (s, y) => s * (y <= FRONT - cut ? half : half - (y - FRONT + cut)); // Rand des Platzes
  const ys = [-0.28, 0.05, 0.36, 0.6, 0.95, 1.4, 1.9, FRONT - cut, 2.75, FRONT];
  for (let i = 0; i + 1 < ys.length; i++) for (const s of [-1, 1]) { // Pflaster zu beiden Seiten der Rinne
    const [y0, y1] = [ys[i], ys[i + 1]], out = (y) => (y < 0.3 ? s * 0.98 : edgeX(s, y)), lip = (y) => inTo(0, y) + s * inTo(1, y);
    const parts = plain ? 1 : 4, mix = (y, t) => [lip(y) + (out(y) - lip(y)) * t, y, level];
    for (let k = 0; k < parts; k++) slab(b, [mix(y0, k / parts), mix(y0, (k + 1) / parts), mix(y1, (k + 1) / parts), mix(y1, k / parts)], rng);
    b.quad([lip(y0), y0, level - 0.22], [lip(y1), y1, level - 0.22], [lip(y1), y1, level], [lip(y0), y0, level], NEW, EDGE.NONE);
  }
  for (let i = 0; i + 1 < ys.length; i++) { const [y0, y1] = [ys[i], ys[i + 1]], e = (y, s) => [inTo(0, y) + s * inTo(1, y), y, level - 0.1]; for (const s of [-1, 1]) water(b, [e(y0, s), e(y1, s), [inTo(0, y1), y1, level - 0.1], [inTo(0, y0), y0, level - 0.1]], [0.05, 0.05, 0.9, 0.9]); }
  for (let i = 0; i + 1 < outline.length; i++) { // Stützmauer, vorn unterbrochen vom Überlauf
    const [p, q] = [outline[i], outline[i + 1]];
    b.quad([p[0] * 1.03, p[1] * 1.03, skirt], [q[0] * 1.03, q[1] * 1.03, skirt], [q[0], q[1], level], [p[0], p[1], level], i === 3 ? OLD : NEW, edge);
  }
  const spill = GUTTER.at(-1), foot = 0.06, first = b.data.length, w = spill[2];
  b.quad([spill[0] - w, FRONT + 0.12, foot], [spill[0] + w, FRONT + 0.12, foot], [spill[0] + w, FRONT + 0.03, level - 0.1], [spill[0] - w, FRONT + 0.03, level - 0.1], STUFF.FALL, EDGE.NONE);
  [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]].forEach(([u, v], k) => { b.data[first + k * 12 + 6] = u * 0.9; b.data[first + k * 12 + 7] = v; });
  // Becken: gefasster Halbkreis, vorn offen zum Bach
  const n = plain ? 6 : 12, arcs = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (0.62 + 1.76 * (i / n)); return [Math.cos(a), Math.sin(a)]; }), rim = (k, z) => arcs.map(([c, s]) => [POOL[0] + c * k, POOL[1] + s * k * 0.95, z]);
  const pool = rim(0.44, 0.07);
  pool.forEach((p, i) => water(b, [p, pool[(i + 1) % pool.length], [...POOL, 0.07], [...POOL, 0.07]], [0.05, 0.05, 0.6, 0.6]));
  const [a0, a1, a2] = [rim(0.42, 0.24), rim(0.56, 0.24), rim(0.6, -0.4)];
  for (let i = 0; i < n; i++) if (a1[i][1] > FRONT - 0.05 || a1[i + 1][1] > FRONT - 0.05) b.quad(a2[i], a2[i + 1], a1[i + 1], a1[i], NEW, edge).quad(a1[i], a1[i + 1], a0[i + 1], a0[i], NEW, EDGE.NONE).quad(rim(0.42, 0)[i], rim(0.42, 0)[i + 1], a0[i + 1], a0[i], NEW, EDGE.NONE);
  // Breite Treppe und Straße im Osten der Rinne
  steps(b, [0.62, FRONT + 1.0, 0.18], [0.62, FRONT, level], 1.35, { n: 5, stuff: NEW, plain });
  const road = [[0.66, FRONT + 0.95, 0.2], [0.76, 4.5, 0.2], [0.95, 5.0, 0.28], [1.2, 5.5, 0.38], [1.5, 5.95, 0.46]]; // sie läuft in lose Platten aus
  if (plain) ribbon(b, road, 0.7, { stuff: PAVE, skirt: 0.3 });
  else for (let k = 0; k < 13; k++) { const t = (k / 13) * (road.length - 1), i = Math.floor(t), [x, y, z] = lerp3(road[i], road[i + 1], t - i), w = 0.27; for (const s of [-1, 0, 1]) if (k < 6 || rng() > (k - 5) * 0.1) b.box([x + s * w + (rng() - 0.5) * 0.04, y, z - 0.3], 1.25, w * 0.92, 0.17, 0.3 + rng() * 0.03, { stuff: PAVE, edge: EDGE.NONE }); }
  // Brustwehr mit Pfosten, an Treppe und Überlauf offen
  const rail = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); b.box([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, level], Math.atan2(q[1] - p[1], q[0] - p[0]), 0.14, l, 0.3, { stuff: NEW, edge }); };
  const k = 0.96, bend = [-half + cut, FRONT * k];
  for (const s of [-1, 1]) { rail([s * half * k, 0.5], [s * half * k, FRONT - cut]); rail([s * half * k, FRONT - cut], [s * (half - cut) * 0.99, FRONT * k]); }
  if (spill[0] - 0.3 > bend[0]) rail([bend[0], FRONT * k], [spill[0] - 0.24, FRONT * k]);
  rail([spill[0] + 0.24, FRONT * k], [-0.1, FRONT * k]);
  if (plain) return;
  for (const [x, y, lamp] of [[-half * k, 0.55, 0], [-half * k, FRONT - cut, 1], [half * k, 0.55, 0], [half * k, FRONT - cut, 1], [-0.12, FRONT * k, 1], [1.38, FRONT * k, 1]]) {
    b.box([x, y, level], Math.PI / 2, 0.24, 0.24, 0.42, { stuff: NEW, edge: EDGE.ALL });
    if (lamp) b.loft([ring(4, 0.08, level + 0.42, { cx: x, cy: y, rot: 0.785 }), ring(4, 0.08, level + 0.58, { cx: x, cy: y, rot: 0.785 })], { stuff: STUFF.WINDOW, edge: EDGE.NONE }).loft([ring(4, 0.13, level + 0.58, { cx: x, cy: y, rot: 0.785 }), ring(4, 0.01, level + 0.7, { cx: x, cy: y, rot: 0.785 })], { stuff: OLD, edge: EDGE.NONE });
  }
  rubble(b, [2.3, 3.1, 0.12], 0.6, 9, rng, { size: 0.2, stuff: OLD }); rubble(b, [-2.4, 2.9, 0.12], 0.5, 6, rng, { size: 0.16, stuff: OLD }); // Reste des alten Tors
}

/** Wehrgang, in die Wand gehauen: Der Fels bleibt unter der Brüstung und über dem Sturz stehen, dazwischen liegt der Gang mit schmalen Fenstern. */
function gallery(b, x0, x1, z, windows, plain) {
  const n = plain ? 2 : Math.max(4, Math.round((x1 - x0) / 0.5)), xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n), lie = (x) => flank(x, z + 0.1), edge = plain ? EDGE.NONE : EDGE.ENDS, tall = 0.66;
  const end = (x) => Math.min(1, Math.min(x - x0, x1 - x) / 0.55 + 0.05), out = (x) => 0.34 * end(x); // an den Enden läuft der Gang in den Fels aus
  const strip = (y0, h0, y1, h1, stuff, e = EDGE.NONE) => { for (let i = 0; i < n; i++) { const [a, c] = [xs[i], xs[i + 1]]; b.quad([a, lie(a) + y0(a), z + h0(a)], [c, lie(c) + y0(c), z + h0(c)], [c, lie(c) + y1(c), z + h1(c)], [a, lie(a) + y1(a), z + h1(a)], stuff, e); } }, k = (v) => () => v;
  strip(k(-0.05), (x) => -0.5 - 0.5 * end(x), out, k(-0.02), STUFF.ROCK);
  strip(out, k(-0.02), out, k(0.2), NEW, edge); strip(out, k(0.2), (x) => out(x) - 0.1, k(0.2), NEW);
  strip((x) => out(x) - 0.1, k(0.03), k(-0.3), k(0.03), PAVE);
  strip(k(0.03), k(0), k(0.03), k(tall), OLD);
  strip((x) => 0.24 * end(x), k(tall), (x) => 0.24 * end(x), k(tall + 0.12), NEW, edge); strip((x) => 0.24 * end(x), k(tall + 0.12), k(-0.5), (x) => tall + 0.2 + 0.5 * end(x), STUFF.ROCK);
  if (plain) return;
  for (let i = 0; i <= windows; i++) { const x = x0 + 0.45 + (i / windows) * (x1 - x0 - 0.9), y = lie(x); b.box([x, y + 0.14, z], Math.PI / 2, 0.13, 0.2, tall, { stuff: NEW, edge: EDGE.SIDES }); } // Pfeiler zwischen den Fenstern
  for (let i = 0; i < windows; i++) { const x = x0 + 0.45 + ((i + 0.5) / windows) * (x1 - x0 - 0.9), slant = Math.atan2(1, -(lie(x + 0.1) - lie(x - 0.1)) / 0.2); opening(b, frameAt([x, lie(x) + 0.05, z], slant), 0, 0, 0.2, 0.15, 0.4, { stuff: STUFF.WINDOW }); }
}

/** Aussichtsterrasse: Halbrund, das aus der Wand tritt, dahinter eine Pforte im Fels. */
function terrace(b, x, z, r, plain) {
  const y = flank(x, z) - 0.15, n = plain ? 5 : 9, bow = (k, h) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n); return [x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8, h]; });
  const strip = (p, q, stuff, edge = EDGE.NONE) => { for (let i = 0; i < n; i++) b.quad(p[i], p[i + 1], q[i + 1], q[i], stuff, edge); };
  strip(bow(r * 0.25, z - 1.3), bow(r, z - 0.1), STUFF.ROCK); strip(bow(r, z - 0.1), bow(r, z + 0.2), NEW, plain ? EDGE.NONE : EDGE.ENDS); strip(bow(r, z + 0.2), bow(r - 0.12, z + 0.2), NEW); strip(bow(r - 0.12, z + 0.2), bow(r - 0.12, z + 0.02), NEW);
  b.cap(bow(r - 0.12, z + 0.02), PAVE);
  if (plain) return;
  const door = frameAt([x, flank(x, z + 0.4) + 0.2, z], Math.PI / 2), rim = [[-0.34, 0], [-0.34, 0.6], [-0.14, 0.82], [0.14, 0.82], [0.34, 0.6], [0.34, 0]], hole = [[-0.2, 0], [-0.2, 0.46], [-0.09, 0.62], [0.09, 0.62], [0.2, 0.46], [0.2, 0]];
  for (let i = 0; i + 1 < rim.length; i++) { b.quad(door(rim[i][0], 0, rim[i][1]), door(rim[i + 1][0], 0, rim[i + 1][1]), door(hole[i + 1][0], 0, hole[i + 1][1]), door(hole[i][0], 0, hole[i][1]), NEW, EDGE.NONE); b.quad(door(rim[i][0], 0, rim[i][1]), door(rim[i + 1][0], 0, rim[i + 1][1]), door(rim[i + 1][0], -0.6, rim[i + 1][1]), door(rim[i][0], -0.6, rim[i][1]), NEW, EDGE.NONE); }
  for (let i = 1; i + 1 < hole.length; i++) { const [p, q, c] = [hole[0], hole[i], hole[i + 1]].map(([u, h]) => door(u, -0.02, h)); b.quad(p, q, c, lerp3(p, c, 0.01), STUFF.WINDOW, EDGE.NONE); }
}

export function buildErebor(plain = false) {
  const b = new Solid(), rng = dice(2941);
  rock(b, rng, plain);
  gate(b, plain);
  court(b, rng, plain);
  gallery(b, -3.7, -0.3, 8.4, 6, plain);
  terrace(b, 1.35, 8.7, 0.85, plain);
  if (!plain) gallery(b, 0.5, 3.1, 11.3, 4, plain);
  return b;
}

/** Wachposten der Zwerge auf dem Rabenberg: ein kantiger, abgebrochener Turm auf dem schmalen Kamm, Reste der Mauer, der Steig. Der Hügel gehört zum Gelände. */
export function buildRavenhill(plain = false) {
  const b = new Solid(), rng = dice(2770), top = 3.75, edge = plain ? EDGE.NONE : EDGE.ALL, n = 8, cx = -0.45;
  const turn = (q, h) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [cx + Math.cos(a) * q, Math.sin(a) * q, typeof h === "number" ? h : h[i]]; });
  const broken = [0.5, 0.42, 0.55, 0.7, 0.95, 1.2, 1.05, 0.7].map((h) => top + h); // die Rückseite steht noch
  b.loft([turn(0.72, top - 0.85), turn(0.6, top + 0.1), turn(0.52, top + 0.14), turn(0.47, broken), turn(0.34, broken), turn(0.34, top + 0.36)], { stuff: NEW, edge }).cap(turn(0.34, top + 0.36), OLD);
  wallRun(b, [[0.15, -0.12, top], [0.8, -0.1, top], [1.45, 0, top - 0.1]], { high: 0.28, thick: 0.2, sink: 0.35, merlons: false, plain, gaps: [[0.62, 0.86]] });
  if (plain) return b;
  opening(b, frameAt([cx, 0, top + 0.1], Math.PI * 0.375), 0, 0.52, 0.0, 0.18, 0.32);
  rubble(b, [0.35, 0.22, top - 0.25], 0.45, 9, rng, { size: 0.14 }); rubble(b, [0.7, 1.35, 0.5], 0.7, 9, rng, { size: 0.15, stuff: OLD });
  for (let k = 0; k < 7; k++) { const t = k / 6; b.box([-0.25 - t * 0.75 + (rng() - 0.5) * 0.08, 0.5 + t * 0.55, top - 0.75 - t * 2.2], 2.2, 0.34, 0.16, 0.35, { stuff: PAVE, edge: EDGE.NONE }); } // ausgetretener Steig
  return b;
}
