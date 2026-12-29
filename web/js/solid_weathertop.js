/**
 * Die Wetterspitze (Amon Sûl / Weathertop) als echter 3D-Körper auf dem Gipfel des Geländes (solid_weathertop.js):
 * - Leitstück für die Ruinen des Nordens: Jeder Stein, jede Stufe und jeder Felsblock bezieht seine absolute Höhe z
 *   über einen wiederverwendbaren Bilinear-Helfer (makeTerrainSampler) direkt aus einem kompakten Höhenraster-Auszug
 *   von .gelaende/gebirge.bin und reicht tief genug in den Hang, damit nichts schwebt.
 * - Mauerring von Amon Sûl (r = 3,45, unregelmäßig gebrochen, meist hüfthoch 0,22–0,38, an zwei Stellen mannshoch
 *   0,74–0,82), darin Reste des runden Turmfundaments, Platten, Schutt und der zentrale Steinhaufen (Gandalfs Zeichen).
 * - Umgestürzte Säulentrommeln am oberen Hang, der schmale alte Aufgang mit ausgetretenen Steinstufen um die
 *   Nordwestflanke und die geschützte Mulde mit Felsblöcken als Windschutz an der Südwestflanke, dazu Grasbüschel.
 * Maße in Daten-Pixeln um site.at [3329.5, 1070.5] (scale: 1), Höhe z absolut (Kuppe bei 13,375).
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, shrub } from "./solid_parts.js";

const AT = [3329.5, 1070.5]; // Gipfelmitte der Wetterspitze in Daten-Pixeln

/**
 * Höhen des Geländes rund um die Wetterspitze, aus den Kacheln, die relief_layer.js zeichnet (nicht aus dem groben
 * Raster am Ende von gebirge.bin, das liegt an der Flanke bis zu 3,7 daneben).
 * Ursprung (3320,5, 1061,5), ein Wert je Daten-Pixel, z = Wert / 20.
 */
const GRID = {
  x0: 3320.5, y0: 1061.5, step: 1, cols: 19, rows: 19, unit: 20,
  bytes: [
    0, 0, 0, 2, 14, 39, 70, 97, 114, 126, 136, 141, 131, 106, 76, 53, 38, 29, 22,
    0, 0, 2, 8, 24, 55, 95, 129, 150, 162, 172, 176, 164, 136, 104, 81, 66, 55, 43,
    1, 4, 10, 20, 39, 73, 119, 160, 184, 197, 206, 208, 194, 165, 135, 115, 101, 86, 66,
    9, 18, 29, 42, 63, 95, 142, 188, 215, 227, 234, 236, 221, 194, 170, 154, 138, 116, 88,
    23, 39, 58, 77, 97, 125, 165, 210, 239, 250, 255, 255, 242, 221, 205, 191, 171, 141, 106,
    41, 65, 91, 117, 141, 164, 192, 229, 256, 264, 266, 266, 257, 245, 235, 220, 194, 159, 121,
    62, 90, 122, 154, 182, 206, 224, 245, 265, 268, 268, 268, 266, 262, 255, 237, 208, 173, 136,
    87, 118, 150, 183, 212, 236, 252, 262, 268, 268, 268, 268, 268, 268, 263, 247, 221, 187, 149,
    114, 148, 180, 210, 234, 253, 265, 268, 268, 268, 268, 268, 268, 268, 266, 254, 229, 193, 149,
    131, 167, 200, 229, 251, 264, 268, 268, 268, 268, 268, 268, 268, 268, 267, 253, 222, 179, 130,
    125, 162, 198, 229, 252, 265, 268, 268, 268, 268, 268, 268, 268, 268, 263, 240, 201, 154, 105,
    99, 135, 172, 206, 235, 256, 267, 268, 268, 268, 268, 268, 268, 268, 263, 237, 196, 147, 97,
    70, 104, 141, 180, 216, 245, 263, 268, 268, 268, 268, 268, 268, 268, 264, 242, 205, 156, 104,
    50, 83, 122, 164, 204, 235, 255, 266, 268, 268, 268, 268, 268, 268, 263, 241, 205, 161, 112,
    39, 70, 108, 148, 185, 216, 242, 261, 268, 268, 268, 268, 268, 268, 261, 239, 202, 158, 111,
    31, 58, 91, 126, 160, 195, 229, 252, 259, 258, 260, 260, 258, 259, 254, 236, 200, 154, 107,
    21, 43, 69, 100, 136, 176, 212, 233, 236, 235, 239, 239, 235, 236, 236, 224, 195, 152, 105,
    12, 27, 49, 78, 116, 156, 189, 204, 203, 201, 207, 209, 203, 201, 204, 200, 181, 146, 103,
    5, 15, 33, 61, 97, 133, 158, 165, 162, 162, 169, 171, 165, 161, 163, 165, 156, 132, 97,
  ],
};

/**
 * Wiederverwendbarer Geländehöhen-Helfer für Gipfel- und Hangruinen (auch für Fornost, Amon Hen, Cirith Ungol):
 * Liest aus einem kompakten gebirge.bin-Raster per bilinearer Interpolation die exakte absolute Höhe z an jedem
 * lokalen Punkt (dx, dy) relativ zu center = [cx, cy].
 */
export function makeTerrainSampler(center, { x0, y0, step, cols, rows, bytes, unit = 8 }) {
  const cell = (c, r) => bytes[Math.max(0, Math.min(rows - 1, r)) * cols + Math.max(0, Math.min(cols - 1, c))] / unit;
  const zAt = (dx, dy) => {
    const gx = (center[0] + dx - x0) / step, gy = (center[1] + dy - y0) / step;
    const c = Math.floor(gx), r = Math.floor(gy), tx = Math.max(0, Math.min(1, gx - c)), ty = Math.max(0, Math.min(1, gy - r));
    const a = cell(c, r) * (1 - tx) + cell(c + 1, r) * tx;
    const b = cell(c, r + 1) * (1 - tx) + cell(c + 1, r + 1) * tx;
    return a * (1 - ty) + b * ty;
  };
  const slopeAt = (dx, dy) => [(zAt(dx + 0.5, dy) - zAt(dx - 0.5, dy)), (zAt(dx, dy + 0.5) - zAt(dx, dy - 0.5))];
  return { zAt, slopeAt };
}

const { zAt, slopeAt } = makeTerrainSampler(AT, GRID);

/**
 * Gebrochener, dem Gelände folgender Mauerbogen entlang eines Kreisrings um (cx, cy).
 * Jede Ecke sitzt tief (sink) im Boden; die Oberkante folgt einem unregelmäßigen Höhenprofil [winkel, höhe].
 */
function ruinedArc(b, [cx, cy], r, thick, profile, { sink = 0.40, stuff = STUFF.STONE, capStuff = STUFF.WALL, plain = false } = {}) {
  const hw = thick / 2;
  const pt = (a, dr, dz) => {
    const x = cx + Math.cos(a) * (r + dr), y = cy + Math.sin(a) * (r + dr);
    return [x, y, zAt(x, y) + dz];
  };
  const edgeMode = plain ? EDGE.NONE : EDGE.ENDS;
  for (let i = 0; i + 1 < profile.length; i++) {
    const [a0, h0] = profile[i], [a1, h1] = profile[i + 1];
    const [o0b, o1b, o1t, o0t] = [pt(a0, hw, -sink), pt(a1, hw, -sink), pt(a1, hw * 0.9, h1), pt(a0, hw * 0.9, h0)];
    const [i0b, i1b, i1t, i0t] = [pt(a0, -hw, -sink), pt(a1, -hw, -sink), pt(a1, -hw * 0.9, h1), pt(a0, -hw * 0.9, h0)];
    b.quad(o0b, o1b, o1t, o0t, stuff, edgeMode);
    b.quad(i1b, i0b, i0t, i1t, stuff, edgeMode);
    b.quad(o0t, o1t, i1t, i0t, capStuff, EDGE.NONE);
    if (i === 0) b.quad(i0b, o0b, o0t, i0t, stuff, EDGE.NONE);
    if (i + 2 === profile.length) b.quad(o1b, i1b, i1t, o1t, stuff, EDGE.NONE);
  }
}

/** Kantiger, fest im Hang sitzender Stein- oder Felsblock (reicht tief in den Boden, schwebt nie). */
function groundBlock(b, [cx, cy], sx, sy, sz, rot, { stuff = STUFF.STONE, sink = 0.34 } = {}) {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  const at = (u, v, dh) => {
    const x = cx + c * u - s * v, y = cy + s * u + c * v;
    return [x, y, zAt(x, y) + dh];
  };
  const low = [at(-sx, -sy, -sink), at(sx, -sy * 0.92, -sink), at(sx * 0.94, sy, -sink), at(-sx * 0.95, sy * 0.9, -sink)];
  const top = [at(-sx * 0.78, -sy * 0.75, sz), at(sx * 0.76, -sy * 0.72, sz * 0.92), at(sx * 0.74, sy * 0.72, sz * 0.86), at(-sx * 0.76, sy * 0.78, sz * 0.96)];
  b.loft([low, top], { stuff, edge: EDGE.NONE });
  b.quad(top[0], top[1], top[2], top[3], stuff, EDGE.NONE);
}

/** Umgestürzte Säulentrommel, liegt fest im Hang eingebettet. */
function columnDrum(b, [cx, cy], r, len, angle, { stuff = STUFF.STONE } = {}) {
  const [ca, sa] = [Math.cos(angle), Math.sin(angle)];
  const [sx, sy] = slopeAt(cx, cy);
  const slopeAlong = sx * ca + sy * sa;
  const n = 7;
  const end = (t) => {
    const mx = cx + ca * t, my = cy + sa * t, mz = zAt(mx, my) + r * 0.56;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU, side = Math.cos(a) * r, up = Math.sin(a) * r;
      return [mx - sa * side, my + ca * side, mz + up - Math.abs(slopeAlong) * 0.08];
    });
  };
  const r0 = end(-len / 2), r1 = end(len / 2);
  b.loft([r0, r1], { stuff, edge: EDGE.NONE });
  b.cap(r0, STUFF.WALL).cap(r1, STUFF.WALL);
}

/** Steinhaufen (Cairn) in der Mitte des Rings, gekrönt von einem flachen Stein (Gandalfs Zeichen). */
function cairn(b, [cx, cy], rng, plain) {
  const z0 = zAt(cx, cy);
  const seg = plain ? 7 : 10;
  const layer = (rad, dh, twist) => Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * TAU + twist, j = 0.86 + rng() * 0.28;
    const x = cx + Math.cos(a) * rad * j, y = cy + Math.sin(a) * rad * j;
    return [x, y, zAt(x, y) + dh];
  });
  const r0 = layer(0.78, -0.20, 0), r1 = layer(0.58, 0.17, 0.3), r2 = layer(0.32, 0.38, 0.6);
  b.loft([r0, r1, r2], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(r2, STUFF.STONE);
  const cap = ring(6, 0.22, z0 + 0.41, { cx: cx + 0.03, cy: cy - 0.02, rot: 0.4 });
  b.loft([ring(6, 0.24, z0 + 0.35, { cx: cx + 0.03, cy: cy - 0.02, rot: 0.4 }), cap], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(cap, STUFF.WALL);
}

/**
 * Schmaler alter Aufgang: dicht unterteilter Pfad, der exakt der Wölbung der Bergflanke folgt,
 * mit flachen, ausgetretenen Steinstufen (im Fels-Ton statt grellem Ocker).
 */
function ascentPath(b, rawPts, plain) {
  // Feine Unterteilung (alle ~0,6 Daten-Pixel), damit das Band an jeder Kurve plan am Hang anliegt
  const pts = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i++) {
    const [ax, ay] = rawPts[i - 1], [bx, by] = rawPts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.6));
    for (let k = 1; k <= n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  const half = 0.14;
  const norm = (i) => {
    const a = pts[Math.max(0, i - 1)], e = pts[Math.min(pts.length - 1, i + 1)];
    const dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const [n0x, n0y] = norm(i), [n1x, n1y] = norm(i + 1);
    const p = (x, y, nx, ny, d, dz) => [x + nx * d, y + ny * d, zAt(x + nx * d, y + ny * d) + dz];
    // Flaches Pfadband dicht am Fels, Ränder leicht in den Hang getaucht
    b.quad(p(x0, y0, n0x, n0y, -half, 0.02), p(x0, y0, n0x, n0y, half, 0.02), p(x1, y1, n1x, n1y, half, 0.02), p(x1, y1, n1x, n1y, -half, 0.02), STUFF.ROOF, EDGE.NONE);
    for (const s of [-1, 1]) {
      b.quad(p(x0, y0, n0x, n0y, s * half, 0.02), p(x1, y1, n1x, n1y, s * half, 0.02), p(x1, y1, n1x, n1y, s * (half + 0.07), -0.14), p(x0, y0, n0x, n0y, s * (half + 0.07), -0.14), STUFF.ROCK, EDGE.NONE);
    }
    if (plain || i % 2 === 1) continue;
    // Einzelne flache, ausgetretene Steinstufen quer zum Pfad
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5, ang = Math.atan2(y1 - y0, x1 - x0);
    groundBlock(b, [mx, my], 0.12, half * 0.85, 0.06, ang, { stuff: STUFF.WALL, sink: 0.20 });
  }
}

/** Verkrüppelter Busch / Grasbüschel fest auf Geländehöhe zAt(x, y). */
function summitTuft(b, [cx, cy], r, rng) {
  const z = zAt(cx, cy);
  shrub(b, [cx, cy, z - 0.06], r, rng);
}

/**
 * Baut die Ruine auf der Wetterspitze (Amon Sûl).
 * plain = true: ruhige Fassung für mittlere und weite Entfernung (Ring, Steinhaufen, große Blöcke, Pfad).
 */
export function buildWeathertop(plain = false) {
  const b = new Solid(), rng = dice(30181006);
  const R = 3.45; // Halbmesser des Mauerrings (Vorgabe: 3 bis 3,8)

  // a) DER MAUERRING VON AMON SÛL: unregelmäßig gebrochen (3 Lücken, meist hüfthoch 0,22–0,38, an 2 Stellen mannshoch 0,76–0,82)
  const arcNE = [
    [-2.55, 0.20], [-2.20, 0.36], [-1.82, 0.28], [-1.42, 0.48],
    [-1.08, 0.80], [-0.82, 0.70], [-0.52, 0.34], [-0.22, 0.20], // mannshoher Nordost-Zahn
  ];
  const arcSE = [
    [0.24, 0.22], [0.58, 0.38], [0.95, 0.28], [1.32, 0.36],
  ];
  const arcSW = [
    [1.68, 0.24], [1.96, 0.60], [2.22, 0.76], [2.46, 0.44], [2.72, 0.24], // zweiter mannshoher Zahn im Südwesten
  ];
  ruinedArc(b, [0, 0], R, 0.58, arcNE, { sink: 0.42, plain });
  ruinedArc(b, [0, 0], R, 0.54, arcSE, { sink: 0.42, plain });
  ruinedArc(b, [0, 0], R, 0.58, arcSW, { sink: 0.42, plain });

  // Zentraler Steinhaufen (Cairn) mit flachem Runenstein
  cairn(b, [0.15, 0.05], rng, plain);

  // b) RESTE DES RUNDEN TURMFUNDAMENTS (innerer Steinkreis um r = 1,65) + umgestürzte Säulentrommeln am Hang
  ruinedArc(b, [-0.25, -0.30], 1.65, 0.38, [[-2.1, 0.16], [-1.4, 0.28], [-0.7, 0.18]], { sink: 0.24, stuff: STUFF.WALL, capStuff: STUFF.STONE, plain });
  ruinedArc(b, [-0.25, -0.30], 1.65, 0.36, [[0.4, 0.14], [1.1, 0.24], [1.7, 0.15]], { sink: 0.24, stuff: STUFF.WALL, capStuff: STUFF.STONE, plain });

  const drums = plain
    ? [[-1.6, 1.4, 0.20, 0.46, 0.6], [2.2, -1.8, 0.19, 0.44, -0.8]]
    : [
      [-1.65, 1.35, 0.20, 0.48, 0.6], [2.15, -1.75, 0.19, 0.46, -0.8], [1.45, 2.25, 0.18, 0.42, 1.2],
      [-4.15, -2.25, 0.19, 0.46, 0.4], [4.25, 1.65, 0.18, 0.44, -0.5], [-2.15, 4.25, 0.18, 0.42, 0.9],
    ];
  for (const [dx, dy, r, len, ang] of drums) columnDrum(b, [dx, dy], r, len, ang);

  // Platten und Schutt im Inneren des Rings (nur genau)
  if (!plain) {
    for (const [px, py, sx, sy, ang] of [
      [-1.4, -1.2, 0.55, 0.42, 0.2], [1.5, -0.6, 0.60, 0.44, -0.3], [-0.9, 1.8, 0.52, 0.38, 0.5],
      [1.2, 1.3, 0.48, 0.36, -0.1], [-2.2, 0.2, 0.50, 0.40, 0.1],
    ]) {
      groundBlock(b, [px, py], sx, sy, 0.05, ang, { stuff: STUFF.WALL, sink: 0.18 });
    }
    for (let i = 0; i < 16; i++) {
      const a = rng() * TAU, d = 1.0 + rng() * 2.9;
      groundBlock(b, [Math.cos(a) * d, Math.sin(a) * d], 0.14 + rng() * 0.14, 0.11 + rng() * 0.12, 0.12 + rng() * 0.16, rng() * TAU, { stuff: i % 3 ? STUFF.STONE : STUFF.ROCK, sink: 0.22 });
    }
  }

  // c) DER ALTE AUFGANG: schmaler, gestufter Bergpfad um die Nordwestflanke bis in die Westlücke des Rings
  const trail = [
    [-1.4, -6.9], [-3.2, -5.8], [-4.5, -4.1], [-4.9, -2.0], [-4.2, -0.3], [-3.2, 0.15],
  ];
  ascentPath(b, trail, plain);

  // d) DIE GESCHÜTZTE MULDE AN DER SÜDWESTFLANKE MIT FELSBLÖCKEN ALS WINDSCHUTZ
  // Dicht unterhalb der Kuppenkante bei (-4.5, 2.2) (z ~ 12,0), organischer Halbkreis aus groben Felsblöcken
  const dellBoulders = [
    [-5.35, 1.75, 0.58, 0.44, 0.48, 0.3],
    [-5.10, 2.75, 0.64, 0.48, 0.54, -0.4],
    [-4.15, 3.15, 0.54, 0.44, 0.44, 0.7],
    [-3.65, 2.45, 0.48, 0.38, 0.38, -0.2],
    [-4.80, 1.25, 0.46, 0.36, 0.40, 0.5],
  ];
  for (const [bx, by, sx, sy, sz, rot] of plain ? dellBoulders.slice(0, 3) : dellBoulders) {
    groundBlock(b, [bx, by], sx, sy, sz, rot, { stuff: STUFF.ROCK, sink: 0.52 });
  }
  // Kleine, unauffällige Stein-Feuerstelle in der Mulde (nur genau)
  if (!plain) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      groundBlock(b, [-4.45 + Math.cos(a) * 0.24, 2.20 + Math.sin(a) * 0.24], 0.08, 0.07, 0.07, a, { stuff: STUFF.WALL, sink: 0.16 });
    }
  }

  // e) GRASBÜSCHEL UND WENIGE VERKRÜPPELTE BÜSCHE ZWISCHEN DEN STEINEN (nur genau)
  if (!plain) {
    for (const [gx, gy, gr] of [
      [-2.8, -1.8, 0.24], [2.4, -2.1, 0.22], [2.6, 1.8, 0.25], [-1.9, 2.7, 0.22],
      [0.6, -2.8, 0.20], [-3.9, 1.5, 0.26], [-5.2, 2.2, 0.24], [3.6, -0.4, 0.22],
    ]) {
      summitTuft(b, [gx, gy], gr, rng);
    }
  }

  return b;
}
