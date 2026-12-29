/**
 * Edoras als echter 3D-Körper (solid_edoras.js): ein grüner, freistehender Hügel vor den Weißen Bergen,
 * südlich der Biegung des Schneeborns. Wall, Graben und Dornenhecke umschließen den Fuß, das Tor zeigt nach
 * Süden zum Treffpunkt der Straßen. Davor liegen zwei klare Reihen Grabhügel der Könige (9 im Westen, 7 im Osten)
 * mit wenigen weißen Blumen. Ein gepflasterter Weg windet sich in Kehren hinauf, begleitet von einem kleinen Bach
 * in einer Steinrinne. Oben auf der grünen Terrasse steht Meduseld, die Goldene Halle, mit Giebel und Vorhalle
 * nach Süden gerichtet. Maße in Daten-Pixeln um SITES.Edoras.at (scale: 1).
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";

const TAU = Math.PI * 2;
const HILL_RX = 4.65, HILL_RY = 3.85; // Halbmesser des Hügels (Ost-West leicht gestreckt)
const HILL_TOP = 2.42;                // Höhe der oberen Terrasse in Daten-Pixeln
const TERRACE_Y = -0.35;              // Mitte der Terrasse leicht nach Norden versetzt
const GATE_X = 0.0, GATE_Y = 3.72;    // Südtor

/** Asymmetrischer Umrissfaktor für natürlichen Hügelverlauf ohne symmetrische Scheibe. */
function wobble(a) {
  return 1
    + 0.065 * Math.cos(a * 2 - 0.5)
    + 0.050 * Math.sin(a * 3 + 0.9)
    + 0.032 * Math.cos(a * 5 - 1.2)
    + 0.018 * Math.sin(a * 7 + 0.4);
}

/** Normierter Abstand zum Hügelzentrum (1.0 ≈ Fußlinie der Palisade). */
function hillR(x, y) {
  const dx = x / HILL_RX, dy = (y - TERRACE_Y * 0.45) / HILL_RY;
  return Math.hypot(dx, dy) / wobble(Math.atan2(dy, dx));
}

/** Höhe des Hügels an Punkt (x, y) in Daten-Pixeln; läuft weit außen flach unter den Boden (z = 0). */
function hillZ(x, y) {
  const r = hillR(x, y);
  if (r <= 0.34) return HILL_TOP;
  if (r >= 1.38) return -0.22;
  if (r < 0.86) {
    const t = (r - 0.34) / (0.86 - 0.34);
    const s = t * t * (3 - 2 * t);
    return HILL_TOP * (1 - s * 0.80);
  }
  const t = (r - 0.86) / (1.38 - 0.86);
  const s = t * t * (3 - 2 * t);
  return HILL_TOP * 0.20 * (1 - s) - 0.22 * s;
}

/** Punkt auf dem Hügelring bei Winkel a und normiertem Radius rn. */
function hillPt(a, rn, zOff = 0) {
  const w = wobble(a);
  const x = Math.cos(a) * HILL_RX * rn * w;
  const y = TERRACE_Y * 0.45 + Math.sin(a) * HILL_RY * rn * w;
  return [x, y, hillZ(x, y) + zOff];
}

/** Kleinster Abstand eines Punkts zu einem Linienzug. */
function distToLine(line, x, y) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-6;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
}

/** Kleiner, dunkler, flach in den Hang gedrückter Fels (STUFF.WALL statt hellem STONE). */
function rockOutcrop(b, a, rn, wide, tall, rng) {
  const [cx, cy, cz] = hillPt(a, rn, -0.14);
  const n = 6;
  const bumps = Array.from({ length: n }, () => 0.78 + rng() * 0.42);
  const layer = (k, h) => Array.from({ length: n }, (_, i) => {
    const ang = (i / n) * TAU;
    const rad = wide * k * bumps[i];
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad * 0.78;
    return [px, py, Math.max(hillZ(px, py) - 0.16, cz + h * (0.85 + 0.25 * bumps[i]))];
  });
  b.loft([layer(1.2, -0.02), layer(0.92, tall * 0.65), layer(0.42, tall)], { stuff: STUFF.WALL, edge: EDGE.NONE });
  b.cap(layer(0.42, tall), STUFF.WALL, EDGE.NONE);
}

/** Gibt jeder Ecke ab first ihre eigene Richtung aus der Neigung des Hangs, damit Gras rund wirkt und nicht wie geschliffen. */
function soften(b, first, slope) {
  for (let o = first; o < b.data.length; o += STRIDE) {
    if (b.data[o + 10] !== STUFF.GREEN) continue;
    const [sx, sy] = slope(b.data[o], b.data[o + 1]), l = Math.hypot(sx, sy, 1);
    b.data[o + 3] = sx / l; b.data[o + 4] = sy / l; b.data[o + 5] = 1 / l;
  }
}

/** Länglicher Grabhügel ohne hellen Steinring, der Fuß geht in den Boden über. */
function barrow(b, cx, cy, rx, ry, h, rng, plain) {
  const n = plain ? 8 : 12;
  const rot = (rng() - 0.5) * 0.25;
  const wobbleB = Array.from({ length: n }, () => 0.94 + rng() * 0.12);
  const at = (k, z) => Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * TAU;
    const x = cx + Math.cos(a) * rx * k * wobbleB[i];
    const y = cy + Math.sin(a) * ry * k * wobbleB[i];
    return [x, y, z];
  });
  const first = b.data.length;
  b.loft([at(1.12, -0.04), at(0.88, h * 0.42), at(0.54, h * 0.84), at(0.20, h)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
  b.cap(at(0.20, h), STUFF.GREEN, EDGE.NONE);
  soften(b, first, (x, y) => [((x - cx) / rx ** 2) * h * 1.6, ((y - cy) / ry ** 2) * h * 1.6]);
  // Nur wenige zarte weiße Simbelmynë-Tupfen
  const flowers = plain ? 0 : 5 + Math.floor(rng() * 3);
  for (let i = 0; i < flowers; i++) {
    const fa = rng() * TAU, fr = 0.15 + rng() * 0.45;
    const fx = cx + Math.cos(fa) * rx * fr, fy = cy + Math.sin(fa) * ry * fr;
    const fz = h * (1 - fr * fr * 0.65) + 0.014;
    const s = 0.018 + rng() * 0.010;
    b.quad([fx - s, fy - s, fz], [fx + s, fy - s, fz], [fx + s, fy + s, fz], [fx - s, fy + s, fz], STUFF.STONE, EDGE.NONE);
  }
}

/** Gepflasterter Weg mit Stufen entlang eines Linienzugs. */
function pavedRoad(b, line, halfW, plain) {
  const pts = [];
  const step = plain ? 0.55 : 0.24;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * halfW, ny = (dx / len) * halfW;
    const za = hillZ(ax, ay) + 0.045, zb = hillZ(bx, by) + 0.045;
    const zTop = Math.max(za, zb);
    const aL = [ax + nx, ay + ny, zTop], aR = [ax - nx, ay - ny, zTop];
    const bL = [bx + nx, by + ny, zb], bR = [bx - nx, by - ny, zb];
    b.quad(aL, aR, bR, bL, STUFF.STONE, EDGE.NONE);
    const dL = [ax + nx, ay + ny, za - 0.16], dR = [ax - nx, ay - ny, za - 0.16];
    const eL = [bx + nx, by + ny, zb - 0.16], eR = [bx - nx, by - ny, zb - 0.16];
    b.quad(dL, eL, bL, aL, STUFF.STONE, EDGE.NONE);
    b.quad(eR, dR, aR, bR, STUFF.STONE, EDGE.NONE);
    if (!plain && Math.abs(za - zb) > 0.04) b.quad(dL, dR, aR, aL, STUFF.STONE, EDGE.ENDS);
  }
}

/** Kleiner Bach in einer Steinrinne neben dem Weg. */
function streamGutter(b, line, halfW) {
  const pts = [];
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.25));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
  }
  const rim = 0.04;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const ux = -dy / len, uy = dx / len;
    const za = hillZ(ax, ay) + 0.045, zb = hillZ(bx, by) + 0.045;
    b.quad(
      [ax + ux * halfW, ay + uy * halfW, za],
      [ax - ux * halfW, ay - uy * halfW, za],
      [bx - ux * halfW, by - uy * halfW, zb],
      [bx + ux * halfW, by + uy * halfW, zb],
      STUFF.DARK, EDGE.NONE,
    );
    for (const s of [-1, 1]) {
      const inner = halfW * s, outer = (halfW + rim) * s;
      b.quad(
        [ax + ux * inner, ay + uy * inner, za + 0.025],
        [ax + ux * outer, ay + uy * outer, za + 0.025],
        [bx + ux * outer, by + uy * outer, zb + 0.025],
        [bx + ux * inner, by + uy * inner, zb + 0.025],
        STUFF.STONE, EDGE.NONE,
      );
      b.quad(
        [ax + ux * outer, ay + uy * outer, za - 0.12],
        [bx + ux * outer, by + uy * outer, zb - 0.12],
        [bx + ux * outer, by + uy * outer, zb + 0.025],
        [ax + ux * outer, ay + uy * outer, za + 0.025],
        STUFF.STONE, EDGE.NONE,
      );
    }
  }
}

/** Breites, niedriges Rohirrim-Holzhaus auf niedrigem Steinsockel mit tief herabgezogenem Reetdach. */
function house(b, cx, cy, angle, wide, deep, high, roofH, rng) {
  const zGround = hillZ(cx, cy);
  const plinth = 0.09; // halb so hoch wie vorher, tief genug in den Hang gegen Schweben
  const zBase = zGround - 0.04;
  b.box([cx, cy, zBase - 0.16], angle, wide * 1.03, deep * 1.04, plinth + 0.16, { stuff: STUFF.STONE, edge: EDGE.NONE });
  const zWall = zBase + plinth;
  // Wände aus dunklem Holz + tief herabgezogenes Reetdach
  b.box([cx, cy, zWall], angle, wide, deep, high, {
    stuff: STUFF.WALL, roof: roofH, tiles: STUFF.ROOF, along: true, edge: EDGE.SIDES,
  });
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const at = (u, v, h) => [cx + c * v - s * u, cy + s * v + c * u, zWall + h];
  const overW = wide / 2 + 0.055, overD = deep / 2 + 0.065;
  const eaveZ = high - 0.045, ridgeZ = high + roofH + 0.015;
  for (const side of [-1, 1]) {
    b.quad(
      at(-overW, side * overD, eaveZ),
      at(overW, side * overD, eaveZ),
      at(overW, 0, ridgeZ),
      at(-overW, 0, ridgeZ),
      STUFF.ROOF, EDGE.ENDS,
    );
  }
  // Kleine warme Fenster auf den Langseiten
  for (const side of [-1, 1]) {
    if (rng() > 0.65) continue;
    const u = (rng() - 0.5) * wide * 0.35;
    const v = side * (deep * 0.5 + 0.012);
    b.quad(at(u - 0.055, v, high * 0.34), at(u + 0.055, v, high * 0.34), at(u + 0.055, v, high * 0.68), at(u - 0.055, v, high * 0.68), STUFF.WINDOW, EDGE.NONE);
  }
  // Dunkle Tür an einer Giebelseite
  const gs = rng() < 0.5 ? -1 : 1;
  const du = gs * (wide * 0.5 + 0.012);
  b.quad(at(du, -0.05, 0), at(du, 0.05, 0), at(du, 0.05, high * 0.68), at(du, -0.05, high * 0.68), STUFF.DARK, EDGE.NONE);
}

/** Meduseld, die Goldene Halle: um 90° gedreht (Giebel & Vorhalle nach Süden, First Nord-Süd), geschichtetes Reetdach. */
function meduseld(b, plain) {
  const cx = 0.0, cy = TERRACE_Y - 0.14;
  const zT = HILL_TOP;
  const plinth = 0.22;
  // Etwa 10 % kleiner als zuvor; hallW (Ost-West) schmaler, hallD (Nord-Süd) lang!
  const hallW = 1.08, hallD = 2.32, wallH = 0.58, roofH = 1.12;

  // Grüne Terrassen-Einfassung aus niedrigem Stein
  const rim = (rx, ry, z) => ring(20, 1, z, { cx, cy: cy + 0.10 }).map(([x, y]) => [cx + (x - cx) * rx, (cy + 0.10) + (y - (cy + 0.10)) * ry, z]);
  b.loft([rim(1.48, 1.82, zT - 0.24), rim(1.38, 1.72, zT + 0.05)], { stuff: STUFF.STONE, edge: EDGE.ENDS });
  b.cap(rim(1.38, 1.72, zT + 0.05), STUFF.GREEN, EDGE.NONE);

  // Steinsockel der Halle (angle = Math.PI / 2 -> wide entlang x, deep entlang y)
  b.box([cx, cy, zT - 0.12], Math.PI / 2, hallW + 0.24, hallD + 0.24, plinth + 0.12, { stuff: STUFF.STONE, edge: EDGE.ALL });
  const zFloor = zT + plinth;

  // Hauptkörper aus dunklem Holz, First läuft Nord-Süd (along: false!)
  b.box([cx, cy, zFloor], Math.PI / 2, hallW, hallD, wallH, {
    stuff: STUFF.WALL, roof: roofH, tiles: STUFF.ROCK, along: false, edge: EDGE.ALL,
  });

  // Geschichtetes goldenes Reetdach: 5 Lagen mit leichtem Absatz und sanfter Schwingung
  const layers = plain ? 1 : 5;
  const baseOverX = hallW / 2 + 0.16, baseOverY = hallD / 2 + 0.14;
  const eaveZ = zFloor + wallH - 0.08, ridgeZ = zFloor + wallH + roofH + 0.04;
  for (let i = 0; i < layers; i++) {
    const t0 = i / layers, t1 = (i + 1) / layers;
    // Sanfter Durchhang (leichte Kurve von der Traufe zum First)
    const sag0 = Math.sin(t0 * Math.PI) * 0.06, sag1 = Math.sin(t1 * Math.PI) * 0.06;
    const x0 = baseOverX * (1 - t0) + 0.03 * t0;
    const x1 = baseOverX * (1 - t1);
    const z0 = eaveZ + (ridgeZ - eaveZ) * t0 - sag0;
    const z1 = eaveZ + (ridgeZ - eaveZ) * t1 - sag1 + (plain ? 0 : 0.025);
    const stepOut = plain ? 0 : 0.035;
    for (const s of [-1, 1]) {
      b.quad(
        [cx + s * (x0 + stepOut), cy - baseOverY, z0],
        [cx + s * (x0 + stepOut), cy + baseOverY, z0],
        [cx + s * x1, cy + baseOverY, z1],
        [cx + s * x1, cy - baseOverY, z1],
        STUFF.ROCK, plain ? EDGE.ALL : i ? EDGE.NONE : EDGE.ENDS,
      );
      if (!plain && i > 0) {
        // Kleiner Schatten-Absatz zwischen den Reetlagen
        b.quad(
          [cx + s * (x0 + stepOut), cy - baseOverY, z0],
          [cx + s * (x0 + stepOut), cy + baseOverY, z0],
          [cx + s * x0, cy + baseOverY, z0 - 0.03],
          [cx + s * x0, cy - baseOverY, z0 - 0.03],
          STUFF.ROCK, EDGE.NONE,
        );
      }
    }
  }
  // Betonte Firstkante entlang Nord-Süd
  b.beam([cx, cy - baseOverY - 0.05, ridgeZ - 0.01], [cx, cy + baseOverY + 0.05, ridgeZ - 0.01], 0.11, 0.11, STUFF.ROCK);

  if (!plain) {
    // Geschnitzte, gekreuzte Pferdeköpfe am Süd- und Nordgiebel
    for (const s of [-1, 1]) {
      const gy = cy + s * (baseOverY + 0.02);
      b.beam([cx - 0.12, gy, ridgeZ - 0.14], [cx + 0.06, gy + s * 0.12, ridgeZ + 0.16], 0.08, 0.08, STUFF.ROCK);
      b.beam([cx + 0.12, gy, ridgeZ - 0.14], [cx - 0.06, gy + s * 0.12, ridgeZ + 0.16], 0.08, 0.08, STUFF.ROCK);
    }
    // Geschnitzte Wandpfosten entlang West- und Ostseite
    for (const s of [-1, 1]) {
      const px = cx + s * (hallW / 2 + 0.03);
      for (let i = -3; i <= 3; i++) {
        b.box([px, cy + i * 0.34, zFloor], 0, 0.065, 0.065, wallH, { stuff: STUFF.ROCK, edge: EDGE.NONE });
      }
    }
    // Fenster (leuchten nachts warm golden)
    for (const s of [-1, 1]) {
      const wx = cx + s * (hallW / 2 + 0.018);
      for (const wy of [-0.78, -0.36, 0.36, 0.78]) {
        b.quad(
          [wx, cy + wy - 0.065, zFloor + 0.24],
          [wx, cy + wy + 0.065, zFloor + 0.24],
          [wx, cy + wy + 0.065, zFloor + 0.46],
          [wx, cy + wy - 0.065, zFloor + 0.46],
          STUFF.WINDOW, EDGE.NONE,
        );
      }
    }
  }

  // Vorhalle (Porch) am Südgiebel mit eigenem Giebeldach und vier Säulen
  const porchW = 0.78, porchD = 0.48, porchY = cy + hallD / 2 + porchD / 2;
  b.box([cx, porchY, zT - 0.08], Math.PI / 2, porchW + 0.14, porchD + 0.10, plinth + 0.08, { stuff: STUFF.STONE, edge: EDGE.ALL });
  b.box([cx, porchY, zFloor], Math.PI / 2, porchW, porchD, wallH * 0.80, {
    stuff: STUFF.WALL, roof: roofH * 0.44, tiles: STUFF.ROCK, along: false, edge: EDGE.ALL,
  });
  // Dunkles Portal mit goldenem Rahmen
  const doorY = cy + hallD / 2 + porchD + 0.016;
  b.quad([cx - 0.20, doorY, zFloor], [cx + 0.20, doorY, zFloor], [cx + 0.20, doorY, zFloor + 0.44], [cx - 0.20, doorY, zFloor + 0.44], STUFF.ROCK, EDGE.NONE);
  b.quad([cx - 0.14, doorY + 0.01, zFloor], [cx + 0.14, doorY + 0.01, zFloor], [cx + 0.14, doorY + 0.01, zFloor + 0.39], [cx - 0.14, doorY + 0.01, zFloor + 0.39], STUFF.DARK, EDGE.NONE);
  if (!plain) {
    for (const sx of [-0.33, -0.16, 0.16, 0.33]) {
      b.box([cx + sx, cy + hallD / 2 + porchD + 0.045, zFloor], 0, 0.06, 0.06, wallH * 0.80, { stuff: STUFF.ROCK, edge: EDGE.NONE });
    }
  }

  // Breite Steintreppe nach Süden
  const stairY0 = cy + hallD / 2 + porchD + 0.06;
  const stairSteps = plain ? 3 : 5;
  const stairW = 0.96;
  for (let i = 0; i < stairSteps; i++) {
    const t = i / stairSteps;
    const sy = stairY0 + t * 0.56;
    const sh = (zFloor - (zT - 0.16)) * (1 - t);
    b.box([cx, sy + 0.05, zT - 0.16], Math.PI / 2, stairW, 0.14, sh, { stuff: STUFF.STONE, edge: EDGE.ENDS });
  }
  if (!plain) {
    for (const s of [-1, 1]) {
      const bx = cx + s * (stairW / 2 + 0.08);
      b.box([bx, stairY0 + 0.52, zT - 0.14], 0, 0.12, 0.12, 0.24, { stuff: STUFF.STONE, edge: EDGE.ALL });
      b.cap(ring(6, 0.05, zT + 0.11, { cx: bx, cy: stairY0 + 0.52 }), STUFF.FIRE, EDGE.NONE);
    }
  }
}

/** Wall, Graben, Dornenhecke und Südtor mit zwei Türmchen auf Steinsockeln. */
function rampartAndGate(b, plain) {
  const N = plain ? 32 : 52;
  const wallPts = [], ditchIn = [], ditchOut = [], hedgePts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    wallPts.push([...hillPt(a, 0.93, 0), a]);
    ditchIn.push(hillPt(a, 0.96, 0));
    ditchOut.push(hillPt(a, 1.03, 0));
    hedgePts.push([...hillPt(a, 0.955, 0), a]);
  }
  const nearGate = (x, y) => Math.abs(x - GATE_X) < 0.58 && y > 2.0;

  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    const [ax, ay, az] = wallPts[i], [bx, by, bz] = wallPts[j];
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    if (nearGate(mx, my)) continue;

    if (!plain) {
      const zD = Math.min(ditchIn[i][2], ditchOut[i][2]) - 0.03;
      b.quad(
        [ditchIn[i][0], ditchIn[i][1], zD],
        [ditchOut[i][0], ditchOut[i][1], zD],
        [ditchOut[j][0], ditchOut[j][1], zD],
        [ditchIn[j][0], ditchIn[j][1], zD],
        STUFF.DARK, EDGE.NONE,
      );
    }

    const wallH = 0.36;
    const ang = Math.atan2(by - ay, bx - ax);
    const segLen = Math.hypot(bx - ax, by - ay);
    b.box([mx, my, (az + bz) * 0.5 - 0.14], ang + Math.PI / 2, segLen * 1.05, 0.22, wallH + 0.14, { stuff: STUFF.WALL, edge: EDGE.SIDES });

    if (!plain) {
      const [hax, hay, haz] = hedgePts[i], [hbx, hby, hbz] = hedgePts[j];
      b.box([(hax + hbx) * 0.5, (hay + hby) * 0.5, (haz + hbz) * 0.5 - 0.08], ang + Math.PI / 2, segLen * 1.05, 0.20, 0.22, { stuff: STUFF.GREEN, edge: EDGE.NONE });
    }
  }

  // Südtor
  const gz = hillZ(GATE_X, GATE_Y);
  for (const s of [-1, 1]) {
    const tx = GATE_X + s * 0.54;
    b.box([tx, GATE_Y, gz - 0.18], 0, 0.50, 0.50, 0.18, { stuff: STUFF.STONE, edge: EDGE.NONE });
    b.box([tx, GATE_Y, gz], 0, 0.44, 0.44, 0.72, { stuff: STUFF.WALL, roof: 0.36, tiles: STUFF.ROOF, edge: EDGE.ALL });
    if (!plain) b.quad([tx - 0.05, GATE_Y + 0.23, gz + 0.40], [tx + 0.05, GATE_Y + 0.23, gz + 0.40], [tx + 0.05, GATE_Y + 0.23, gz + 0.56], [tx - 0.05, GATE_Y + 0.23, gz + 0.56], STUFF.WINDOW, EDGE.NONE);
  }
  b.box([GATE_X, GATE_Y, gz + 0.48], Math.PI / 2, 0.80, 0.32, 0.22, { stuff: STUFF.WALL, roof: 0.20, tiles: STUFF.ROOF, along: true, edge: EDGE.ALL });
  b.quad([GATE_X - 0.30, GATE_Y + 0.12, gz - 0.04], [GATE_X + 0.30, GATE_Y + 0.12, gz - 0.04], [GATE_X + 0.30, GATE_Y + 0.12, gz + 0.50], [GATE_X - 0.30, GATE_Y + 0.12, gz + 0.50], STUFF.DARK, EDGE.NONE);
}

export function buildEdoras(plain = false) {
  const b = new Solid();
  const rng = mulberry32(3019);

  // 1) Grüner Hügel mit versetzten Ringen und breitem, unregelmäßigem Fuß weit unter dem Boden (keine Strahlen, keine harte Scheibe)
  const ringsN = plain ? 28 : 44;
  const radii = [1.38, 1.24, 1.12, 1.02, 0.93, 0.84, 0.74, 0.62, 0.48, 0.34];
  const hillRings = radii.map((rn, k) => {
    const shift = (k % 2) * (Math.PI / ringsN); // Ecken von Ring zu Ring versetzen -> keine Strahlen!
    return Array.from({ length: ringsN }, (_, i) => {
      const a = shift + (i / ringsN) * TAU;
      const edgeJit = k < 3 ? (rng() - 0.5) * 0.065 : (rng() - 0.5) * 0.018;
      const zJit = k > 0 && k < radii.length - 1 ? (rng() - 0.5) * 0.06 : 0;
      const [x, y, z] = hillPt(a, rn + edgeJit, zJit);
      return [x, y, k === 0 ? -0.22 : z];
    });
  });
  b.loft(hillRings, { stuff: STUFF.GREEN, edge: EDGE.NONE });
  b.cap(hillRings.at(-1), STUFF.GREEN, EDGE.NONE);
  soften(b, 0, (x, y) => [(hillZ(x - 0.2, y) - hillZ(x + 0.2, y)) / 0.4, (hillZ(x, y - 0.2) - hillZ(x, y + 0.2)) / 0.4]);

  // 2) Höchstens 4 kleine, dunkle, flach in den Hang gedrückte Felsen
  if (!plain) {
    const outcrops = [
      [-2.25, 0.66, 0.46, 0.18],
      [-1.05, 0.62, 0.42, 0.16],
      [-0.35, 0.68, 0.44, 0.15],
      [2.85, 0.70, 0.42, 0.16],
    ];
    for (const [a, rn, w, h] of outcrops) rockOutcrop(b, a, rn, w, h, rng);
  }

  // Wall, Graben, Dornenhecke und Südtor
  rampartAndGate(b, plain);

  // 5) Zwei klare Reihen flacher, länglicher Grabhügel links (9) und rechts (7) am Weg
  for (let i = 0; i < 9; i++) {
    const row = i < 5 ? 0 : 1;
    const col = i < 5 ? i : i - 5;
    const bx = -1.18 - col * 0.86 - row * 0.30 + (rng() - 0.5) * 0.08;
    const by = 4.65 + row * 0.68 + col * 0.12 + (rng() - 0.5) * 0.06;
    const rx = 0.34 + rng() * 0.08, ry = 0.22 + rng() * 0.05;
    barrow(b, bx, by, rx, ry, 0.31 + rng() * 0.05, rng, plain);
  }
  for (let i = 0; i < 7; i++) {
    const row = i < 4 ? 0 : 1;
    const col = i < 4 ? i : i - 4;
    const bx = 1.18 + col * 0.88 + row * 0.30 + (rng() - 0.5) * 0.08;
    const by = 4.65 + row * 0.68 + col * 0.12 + (rng() - 0.5) * 0.06;
    const rx = 0.34 + rng() * 0.08, ry = 0.22 + rng() * 0.05;
    barrow(b, bx, by, rx, ry, 0.31 + rng() * 0.05, rng, plain);
  }

  // Gepflasterter Weg in Kehren vom Tor hinauf zur Halle
  const roadLine = [
    [0.0, 5.15], [0.0, 3.65], [0.82, 2.95], [1.62, 2.25],
    [1.12, 1.55], [-0.52, 1.40], [-1.38, 1.02], [-0.68, 0.85], [0.0, 1.15],
  ];
  pavedRoad(b, roadLine, 0.20, plain);

  // Kleiner Bach in einer Steinrinne (nur in der nahen Fassung)
  const streamLine = [
    [0.62, 0.55], [0.85, 0.92], [1.32, 1.38], [1.92, 1.98],
    [1.48, 2.75], [0.95, 3.25], [0.88, 3.98], [0.95, 4.78],
  ];
  if (!plain) {
    streamGutter(b, streamLine, 0.06);
    b.box([0.62, 0.55, HILL_TOP - 0.28], 0, 0.26, 0.22, 0.20, { stuff: STUFF.STONE, edge: EDGE.ALL });
  }

  // 4) Etwa 20 breite, niedrige Holzhäuser auf halbhohen Steinsockeln (First meist quer zum Hang)
  if (!plain) {
    const houseSpots = [
      // West-Hang
      [-2.55, 1.55], [-1.95, 2.38], [-2.95, 0.45], [-2.25, -0.35],
      [-2.58, -1.18], [-1.72, -1.85], [-3.15, 1.12], [-1.25, 2.92],
      // Ost-Hang
      [2.38, 1.45], [2.95, 0.52], [2.42, -0.45], [1.92, -1.45],
      [2.78, -1.12], [1.95, 2.55], [2.62, 2.08],
      // Nord-Hang
      [-0.85, -2.18], [0.12, -2.35], [1.05, -2.02],
      // Unterer Süd-Hang
      [-1.08, 2.18], [1.75, 0.48],
    ];
    for (const [hx, hy] of houseSpots) {
      if (distToLine(roadLine, hx, hy) < 0.44 || distToLine(streamLine, hx, hy) < 0.34) continue;
      const tangentAngle = Math.atan2(hy, hx) + (rng() - 0.5) * 0.22; // wide tangential, First quer zum Hang
      const w = 0.76 + rng() * 0.22;
      const d = 0.40 + rng() * 0.10;
      const h = 0.13 + rng() * 0.045;
      const rh = 0.17 + rng() * 0.05;
      house(b, hx, hy, tangentAngle, w, d, h, rh, rng);
    }
  }

  // 3) Meduseld, die Goldene Halle
  meduseld(b, plain);

  return b;
}
