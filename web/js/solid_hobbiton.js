/**
 * Hobbingen als echter 3D-Körper (solid_hobbiton.js): Leitstück für das Auenland (Runde 2).
 * Neue Maße: Bühl ~5.2 x 4.2 (Höhe <= 2.4), Höhlen 1.3–1.8 breit / 0.6–0.85 hoch (Tür 0.35–0.45),
 * Beutelsend 2.95 breit / 0.88 hoch. Alte Mühle 1.6 breit mit Wasserrad (Durchmesser 1.0) im Bach.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, frameAt, soften } from "./solid_parts.js";
import { gardenPatch, hedgerow, hobbitHole, orchardTree, shireHouse } from "./solid_auenland.js";

/** Unregelmäßiger Umriss des Bühls. */
function hillWobble(a) {
  return 1
    + 0.075 * Math.cos(a * 2 - 0.6)
    + 0.055 * Math.sin(a * 3 + 1.1)
    + 0.032 * Math.cos(a * 5 - 0.9);
}

/**
 * Höhe des Bühls an Punkt (x, y): höchster Punkt nach NW versetzt, flacher Nebenrücken im Osten,
 * sanfte Mulden dazwischen. Läuft weit außen flach unter den Boden (z = 0).
 */
function hillHeight(x, y) {
  // Hauptkuppe leicht nach West-Nordwest versetzt
  const dx = (x + 0.65) / 4.95, dy = (y + 0.45) / 3.95;
  const a = Math.atan2(dy, dx);
  const r = Math.hypot(dx, dy) / hillWobble(a);
  let h = 0;
  if (r < 1.12) {
    const t = Math.min(1, r / 1.12);
    h = 1.82 * (1 - t * t) ** 1.65;
  }
  // Flacher Nebenrücken im Osten
  const ex = (x - 2.35) / 2.65, ey = (y + 0.05) / 2.15;
  const er = Math.hypot(ex, ey);
  if (er < 1.0) h = Math.max(h, 0.96 * (1 - er * er) ** 1.5);
  // Sanfte Mulde im Südosten / Übergang
  const hollow = 0.22 * Math.exp(-((x - 1.35) ** 2 / 1.8 + (y - 1.15) ** 2 / 1.3));
  const hollow2 = 0.14 * Math.exp(-((x + 2.45) ** 2 / 2.0 + (y - 0.85) ** 2 / 1.5));
  return Math.max(0, h - hollow - hollow2);
}

/** Baut den Bühl mit versetzten Ringen (keine Strahlen von der Mitte nach außen). */
function buildOrganicHill(b, plain) {
  const rx = 5.15, ry = 4.15;
  const n = plain ? 24 : 36;
  const radii = plain ? [1.04, 0.84, 0.62, 0.38, 0.16] : [1.05, 0.92, 0.78, 0.64, 0.50, 0.36, 0.22, 0.09];
  const first = b.data.length;
  const rings = radii.map((rn, k) => {
    const shift = (k % 2) * (Math.PI / n); // Ecken je Ring versetzt -> keine radialen Streifen!
    return Array.from({ length: n }, (_, i) => {
      const a = shift + (i / n) * TAU;
      const w = hillWobble(a);
      const x = Math.cos(a) * rx * rn * w;
      const y = Math.sin(a) * ry * rn * w;
      const z = k === 0 ? -0.14 : hillHeight(x, y) - (rn > 0.88 ? 0.03 : 0);
      return [x, y, z];
    });
  });
  b.loft(rings, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rings.at(-1), STUFF.GREEN, EDGE.NONE);
  // Weiche Normalen aus numerischer Ableitung
  const eps = 0.22;
  soften(b, first, (x, y) => [
    -(hillHeight(x + eps, y) - hillHeight(x - eps, y)) / (2 * eps),
    -(hillHeight(x, y + eps) - hillHeight(x, y - eps)) / (2 * eps),
  ], STUFF.GREEN);
}

/** Schmaler Feldstreifen auf dem Hang oder am Rand. */
function fieldStrip(b, [x, y], angle, w, d, zFn, plain) {
  if (plain) return;
  const at = frameAt([x, y, 0], angle);
  const hw = w / 2, hd = d / 2;
  const p = (u, v) => { const [px, py] = at(u, v, 0); return [px, py, zFn(px, py) + 0.025]; };
  b.quad(p(-hw, -hd), p(hw, -hd), p(hw, hd), p(-hw, hd), STUFF.WALL, EDGE.NONE);
}

/** Hobbingen: unregelmäßiger Bühl, Beutelsend, versetzter Beutelhaldenweg, Dorf, auslaufende Hecken & Felder. */
export function buildHobbiton(plain = false) {
  const b = new Solid();
  const rng = dice(3018);
  const zOf = hillHeight;

  // a) Der Bühl (unregelmäßig, Kuppe nach NW versetzt, flacher Nebenrücken im Osten, keine Strahlen)
  buildOrganicHill(b, plain);

  // b) Beutelsend hoch am Südhang (2.95 breit, 0.78 hoch -> bei 15x sofort klar lesbar, schaut hinten nicht über den Kamm)
  const bagX = -0.35, bagY = 1.18;
  hobbitHole(b, [bagX, bagY, zOf(bagX, bagY) - 0.16], Math.PI / 2, {
    wide: 2.95, high: 0.78, doorSize: 0.44, windows: 4, hasMound: false,
    chimney: true, garden: true, hedge: false, gate: true, plain, rng,
  });
  // Der alte Baum auf der Kuppe über Beutelsend (Gesamthöhe <= 2.4)
  orchardTree(b, [-0.65, -0.55, zOf(-0.65, -0.55) - 0.04], 0.56, rng, { plain });

  // c) Beutelhaldenweg: drei Höhlen, leicht versetzt, verschieden breit und gedreht
  const bagshot = [
    [-2.05, 2.38, Math.PI / 2 + 0.18, 1.34, 0.64, 2],
    [-0.18, 2.62, Math.PI / 2 - 0.06, 1.58, 0.72, 2],
    [1.68, 2.24, Math.PI / 2 - 0.24, 1.42, 0.66, 1],
  ];
  for (const [hx, hy, ang, hw, hh, wins] of bagshot) {
    hobbitHole(b, [hx, hy, zOf(hx, hy) - 0.10], ang, {
      wide: hw, high: hh, windows: wins, hasMound: false,
      chimney: true, garden: !plain, hedge: rng() < 0.4, gate: false, plain, rng,
    });
  }

  // Trampelpfad von Beutelsend hinunter zum Beutelhaldenweg und zur Straße
  if (!plain) {
    const pathSeg = (a, e, hw = 0.14) => {
      const dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * hw, ny = (dx / l) * hw;
      b.quad(
        [a[0] + nx, a[1] + ny, zOf(a[0], a[1]) + 0.025],
        [a[0] - nx, a[1] - ny, zOf(a[0], a[1]) + 0.025],
        [e[0] - nx, e[1] - ny, zOf(e[0], e[1]) + 0.025],
        [e[0] + nx, e[1] + ny, zOf(e[0], e[1]) + 0.025],
        STUFF.STONE, EDGE.NONE,
      );
    };
    pathSeg([-0.32, 1.65], [-0.18, 2.88], 0.16);
    pathSeg([-2.35, 2.95], [-0.18, 3.12], 0.13);
    pathSeg([-0.18, 3.12], [1.95, 2.86], 0.13);
    pathSeg([-0.18, 3.12], [0.22, 4.35], 0.15);
  }

  // d) Dorf am Fuß: 3 weitere Höhlen + 4 verschiedene Häuser (nichts in einer Reihe!)
  const footHoles = [
    [-3.75, 1.15, Math.PI / 2 + 0.62, 1.38, 0.64, 2],
    [3.42, 0.65, Math.PI / 2 - 0.58, 1.48, 0.68, 2],
    [-3.25, -1.65, Math.PI + 0.35, 1.32, 0.62, 1],
  ];
  for (const [hx, hy, ang, hw, hh, wins] of footHoles) {
    hobbitHole(b, [hx, hy, zOf(hx, hy) - 0.06], ang, {
      wide: hw, high: hh, windows: wins, hasMound: true,
      chimney: true, garden: !plain, hedge: rng() < 0.5, gate: false, plain, rng,
    });
  }

  const cottages = [
    [-2.95, 3.55, Math.PI / 2 + 0.28, 0.92, 0.52, 0.32],
    [2.65, 3.15, Math.PI / 2 - 0.36, 0.84, 0.48, 0.28],
    [3.85, 2.15, 0.25, 0.72, 0.44, 0.26],
    [-1.45, 3.95, Math.PI / 2 - 0.18, 0.76, 0.46, 0.27],
  ];
  for (const [cx, cy, ang, w, d, h] of cottages) {
    shireHouse(b, [cx, cy, zOf(cx, cy) - 0.02], ang, w, d, h, { plain, windows: 2 });
  }

  // e) Feldstreifen am Hang, Gärten, auslaufende Hecken und einzelne Obstbäume
  if (!plain) {
    fieldStrip(b, [2.35, -1.25], -0.22, 1.85, 0.65, zOf, plain);
    fieldStrip(b, [2.65, -0.45], -0.18, 1.65, 0.58, zOf, plain);
    fieldStrip(b, [-2.45, -2.55], 0.30, 1.55, 0.58, zOf, plain);

    gardenPatch(b, [-1.95, 3.25, 0], 0.15, 0.78, 0.48, { plain });
    gardenPatch(b, [1.55, 3.65, 0], -0.24, 0.84, 0.52, { plain });
    gardenPatch(b, [3.35, 3.05, 0], 0.12, 0.68, 0.44, { plain });

    // Auslaufende Hecken in die umliegenden Felder (bleiben im Halbmesser reach <= 5.9)
    hedgerow(b, [[-4.45, 2.05], [-3.85, 2.95], [-3.35, 3.45]], { high: 0.15, thick: 0.11, plain });
    hedgerow(b, [[3.15, 3.45], [3.95, 3.15], [4.55, 2.55]], { high: 0.15, thick: 0.11, plain });
    hedgerow(b, [[3.85, -0.65], [4.45, -1.25], [4.85, -1.75]], { high: 0.14, thick: 0.10, plain });
    hedgerow(b, [[-4.15, -0.55], [-4.55, -1.35]], { high: 0.14, thick: 0.10, plain });

    const trees = [
      [-2.25, 1.25, 0.54], [2.15, 1.05, 0.56], [2.95, -1.95, 0.52],
      [-2.05, -2.25, 0.54], [-0.15, -2.95, 0.50], [1.45, -2.55, 0.48],
    ];
    for (const [tx, ty, th] of trees) {
      orchardTree(b, [tx, ty, zOf(tx, ty) - 0.03], th, rng, { plain });
    }
  }

  return b;
}

/**
 * Die alte Mühle am Nordufer der Wässer bei Sandymans Mühlrad (2998.0 / 1037.4).
 * Maße: 1.6 breit, Wasserrad Durchmesser 1.0 auf der Südseite (vom Süden gut sichtbar), bis unter z=-0.3 im Bach.
 */
export function buildMill(plain = false) {
  const b = new Solid();
  const rng = dice(3021);

  // Schlichtes Steinhaus (1.6 breit) am Nordufer; tiefer Sockel bis unter den Wasserspiegel
  shireHouse(b, [0, -0.22, 0], Math.PI / 2, 1.60, 0.92, 0.52, { plain, windows: 3, chimney: true });
  b.box([0, -0.22, -0.55], Math.PI / 2, 1.64, 0.96, 0.58, { stuff: STUFF.STONE, edge: EDGE.NONE });

  // Stützmauer zum Bach
  b.box([0, 0.28, -0.55], Math.PI / 2, 0.85, 0.24, 0.46, { stuff: STUFF.STONE, edge: EDGE.NONE });

  // Großes hölzernes Wasserrad (Durchmesser 1.0 -> rOut = 0.50) an der Südostseite, von Süden und oben klar erkennbar
  const wx = 0.48, wy = 0.44, wz = 0.08;
  const rOut = 0.50, rIn = 0.36, thick = 0.30;
  const segs = plain ? 10 : 16;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
    const p = (x, a, r) => [wx + x, wy + Math.cos(a) * r, wz + Math.sin(a) * r];
    b.quad(p(-thick / 2, a0, rOut), p(thick / 2, a0, rOut), p(thick / 2, a1, rOut), p(-thick / 2, a1, rOut), STUFF.ROCK, EDGE.NONE);
    b.quad(p(-thick / 2, a0, rIn), p(-thick / 2, a1, rIn), p(thick / 2, a1, rIn), p(thick / 2, a0, rIn), STUFF.ROCK, EDGE.NONE);
    for (const sx of [-thick / 2, thick / 2]) {
      b.quad(p(sx, a0, rIn), p(sx, a0, rOut), p(sx, a1, rOut), p(sx, a1, rIn), STUFF.ROCK, EDGE.NONE);
    }
    if (!plain && i % 2 === 0) {
      b.beam([wx, wy, wz], p(0, a0, rOut), 0.055, 0.055, STUFF.ROCK);
    }
  }
  // Kräftige Achse vom Haus ins Wasserrad
  b.beam([wx, 0.14, wz], [wx, wy + 0.18, wz], 0.09, 0.09, STUFF.DARK);

  if (!plain) {
    orchardTree(b, [-1.18, -0.32, 0], 0.60, rng, { plain });
  }

  return b;
}
