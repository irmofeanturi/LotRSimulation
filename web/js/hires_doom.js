/**
 * Der Schicksalsberg (hires_doom.js): ein Aschekegel mit zerbrochenem Kraterrand, tiefen Rinnen, Saurons Straße
 * und der Tür zu den Kammern des Feuers. Am Fuß greift er mit Klingen in die Form des Schattengebirges.
 *
 * Koordinaten: (0, 0) = Mitte des Kraters, Fuß bei y = 42, x von -34 bis 34, eine Einheit = SCALE Daten-Pixel.
 */

import { TONE, MOUNT_DOOM_CRATER, blob, chaikin, footed, fx, grow, lerp, mulberry32, ribbon } from "./hires_art.js";
import { buildMassif } from "./hires_mountains.js";

/** Der Berg als Körper, wenn die Karte gedreht ist: Achse am Boden (Daten-Pixel) und Höhe des Kraters darüber. */
export const DOOM_HIGH = 38;
export const DOOM_AXIS = Object.freeze([4309.0, 1781.5 + DOOM_HIGH]);
/** Läufe der Lava vom Krater abwärts in Daten-Pixeln, overlay_fx.js lässt Glut darin wandern: [Punkte, Breite]. */
export const LAVA_RUNS = [];
const SCALE = 1; // rund 42 Daten-Pixel hoch: überragt Barad-dûr und die Berge ringsum, sprengt aber die Ebene nicht
const FOOT = 42;
const LEFT = [[-34, 42], [-27, 38], [-20.5, 31], [-15.5, 23], [-11.5, 14], [-8, 5.6], [-6, 0.4]];
const RIM = [[-4.4, -0.8], [-3, 0.6], [-1.2, 1.4], [0.8, 1.1], [2.4, -0.4], [3.8, -1.6]];
const RIGHT = [[5.4, 0], [7.6, 6], [11, 14.6], [15.6, 24], [21, 32], [27.6, 38.4], [35, 42]];

const ROAD = [[-31, 43.4], [-20, 37.4], [-4, 38.6], [9, 33.4], [6, 29], [-6, 28.6], [-12, 24.6], [-8, 20.8], [0, 19.6], [4.2, 16.8]];

export function buildVolcano(sink, rng) {
  const [cx, cy] = MOUNT_DOOM_CRATER;
  const at = ([x, y]) => [cx + x * SCALE, cy + y * SCALE], g = (pts) => pts.map(at);
  const acc = footed(sink, cy + (FOOT + 5) * SCALE, 11 * SCALE);
  const any = (a, b) => a + rng() * (b - a);
  const spur = (sub, x, y, hw, H) => buildMassif(sink, sub, { form: "blade", tones: "mordor" }, { px: cx + x * SCALE, baseY: cy + y * SCALE, hw: hw * SCALE, H: H * SCALE }, rng);
  spur(0, -22, 40, 11, 13); spur(8, 24, 40.6, 11, 12);

  // Kegel, die Kanten brechen aus
  const rough = (line) => line.flatMap((a, i) => {
    const b = line[i + 1];
    return b ? [a, [lerp(a[0], b[0], 0.5) + any(-0.7, 0.7), lerp(a[1], b[1], 0.5) + any(-0.8, 0.5)]] : [a];
  });
  const left = rough(LEFT), right = rough(RIGHT);
  const foot = [[27, 45], [20, 42.4], [13, 46.4], [6, 43], [-2, 47], [-9, 43.2], [-16, 46.2], [-24, 42.6], [-29, 44]];
  const ring = [...left, ...RIM, ...right, ...foot];
  acc.add(17, TONE.INK, grow(g(ring), 0.8));
  acc.add(18, TONE.MORD_M, g(ring));
  const spine = [[1.6, 1], [0.6, 7], [3, 13], [0.8, 20], [4.4, 27], [2, 34], [6, 43]];
  acc.add(19, TONE.MORD_D, g([...spine, [13, 46.4], [20, 42.4], [27, 45], ...right.slice().reverse(), [3.8, -1.6], [2.4, -0.4]]));

  // Rinnen und Aschegrate laufen vom Rand auseinander
  const slope = (k, t) => { // k von -1 (linker Umriss) bis 1 (rechter), t von 0 (Rand) bis 1 (Fuß)
    const side = k < 0 ? LEFT.slice().reverse() : RIGHT, y = lerp(3, 43, t);
    let x = side[side.length - 1][0];
    for (let i = 1; i < side.length; i++) if (y <= side[i][1]) { const [a, b] = [side[i - 1], side[i]]; x = lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)); break; }
    return [x * Math.abs(k), y];
  };
  const run = (k, t0, t1, wander = 0.5) => Array.from({ length: 6 }, (_, i) => { const [x, y] = slope(k, lerp(t0, t1, i / 5)); return [x + any(-wander, wander), y]; });
  for (const [k, t0, t1] of [[-0.82, 0.1, 0.62], [-0.6, 0.05, 0.9], [-0.34, 0.16, 0.74], [0.42, 0.14, 0.7], [0.7, 0.06, 0.92]]) acc.add(20, k < 0 ? TONE.ASH : TONE.MORD_M, ribbon(g(run(k, t0, t1)), 0.7 * SCALE, 2.6 * SCALE));
  for (const [k, t0, t1] of [[-0.9, 0.2, 0.8], [-0.7, 0, 0.7], [-0.47, 0.08, 0.95], [-0.2, 0.1, 0.6], [0.2, 0.3, 0.9], [0.55, 0.02, 0.8], [0.86, 0.12, 0.7]]) acc.add(21, k < 0 ? TONE.MORD_D : TONE.INK, ribbon(g(run(k, t0, t1)), 1.1 * SCALE, 0.3 * SCALE));

  // Saurons Straße windet sich bis zur Tür
  const road = chaikin(ROAD, 2, false);
  acc.add(22, TONE.INK, ribbon(g(road), 1.7 * SCALE, 0.9 * SCALE));
  acc.add(23, TONE.ASH, ribbon(g(road), 1.1 * SCALE, 0.5 * SCALE));

  // Glut: dünne Ströme in den Rinnen, einer bricht an der Flanke aus
  LAVA_RUNS.length = 0;
  for (const [k, t0, t1, w] of [[-0.14, 0, 0.5, 1.7], [0.3, 0.02, 0.36, 1.3], [-0.52, 0.34, 0.8, 1.2], [0.62, 0.5, 0.86, 1]]) {
    const path = g(run(k, t0, t1, 0.8));
    LAVA_RUNS.push([path, w * SCALE]);
    acc.add(24, TONE.LAVA, ribbon(path, w * SCALE, w * 0.45 * SCALE));
    acc.add(25, TONE.LAVA_H, ribbon(path.slice(0, 4), w * 0.42 * SCALE, 0.16 * SCALE));
  }

  // Sammath Naur, die Tür im Osthang
  sink.add(26, TONE.LAVA, g(blob(5, 15, 2.8, 2.8, 14, rng, 0)), fx({ soft: true, a: 0.5 }));
  acc.add(27, TONE.INK, g([[3.7, 17], [3.8, 14.2], [5, 12.8], [6.2, 14.2], [6.3, 17]]));
  acc.add(28, TONE.LAVA, g([[4.5, 17], [4.5, 14.8], [5, 14], [5.5, 14.8], [5.5, 17]]));

  // Krater: man sieht über den eingebrochenen Rand in die Glut
  acc.add(29, TONE.INK, g(blob(-0.3, 0.6, 5.4, 1.9, 20, rng, 0.05)));
  acc.add(30, TONE.LAVA, g(blob(-0.3, 0.9, 4.2, 1.2, 18, rng, 0.05)));
  acc.add(31, TONE.LAVA_H, g(blob(-0.4, 1.1, 2.3, 0.6, 14, rng, 0)));
  acc.add(32, TONE.MORD_M, g([[-6, 0.6], [-5, 1.2], [-3.4, 2.6], [-1, 2], [1.4, 2.8], [3.6, 1.6], [5.4, 0.2], [5.2, 2.6], [1.6, 4], [-2.4, 3.6], [-6.2, 2.8]]));
  sink.add(33, TONE.SMOKE, g(blob(1, -3.4, 4.4, 2.6, 16, rng, 0.1)), fx({ soft: true, a: 0.4 }));
}

// ---------------------------------------------------------------------------------------------- Der Berg als Körper
const SLOPE = [[0, 5.4], [0.02, 5.7], [0.14, 8], [0.34, 11.3], [0.56, 15.7], [0.76, 20.6], [0.92, 26.4], [1, 31]]; // Halbmesser vom Krater bis zum Fuß
const DEEP = 0.42; // DEPTH in hires_space.js
const radius = (t) => { let i = 1; while (i < SLOPE.length - 1 && t > SLOPE[i][0]) i++; const [a, b] = [SLOPE[i - 1], SLOPE[i]]; return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); };
/** Stelle am Hang: Winkel a (0 Osten, ein Viertel Süden), t von 0 (Rand) bis 1 (Fuß) -> [nach Osten, nach Süden, Höhe]. */
export const doomAt = (a, t) => { const r = radius(t); return [Math.cos(a) * r, Math.sin(a) * r, DOOM_HIGH * (1 - t)]; };
/** Liegt der Hang bei a auf unserer Seite? */
export const doomSees = ([c, s], a) => Math.sin(a) * c - Math.cos(a) * s > -0.12;
/** Punkt der Zeichnung von Süden -> Stelle am Hang [a, t]. */
function onSlope([x, y]) {
  let best = [Math.PI / 2, 1], miss = Infinity;
  for (let i = 0; i <= 200; i++) {
    const t = i / 200, r = radius(t), u = Math.max(-1, Math.min(1, x / r)), d = Math.sqrt(1 - u * u) * r, e = Math.abs(DOOM_HIGH * t + d * DEEP - y) + Math.max(0, Math.abs(x) - r) * 2;
    if (e < miss) { miss = e; best = [Math.atan2(d, u * r), t]; }
  }
  return best;
}
let marks = null;
/** Was auf dem Hang liegt, in Stellen [a, t]: vorn aus der Zeichnung übernommen, hinten ergänzt. */
export function doomMarks() {
  if (marks) return marks;
  if (!LAVA_RUNS.length) buildVolcano({ add() {}, raw() {} }, mulberry32(4309));
  const rng = mulberry32(911), any = (a, b) => a + rng() * (b - a), [cx, cy] = MOUNT_DOOM_CRATER;
  const down = (a, t0, t1, wander) => Array.from({ length: 7 }, (_, i) => [a + any(-wander, wander), lerp(t0, t1, i / 6)]);
  const ridges = [];
  for (let i = 0; i < 44; i++) { // breite Aschegrate, dazwischen Rinnen, jede anders lang
    const a = ((i + any(0, 1)) / 44) * Math.PI * 2, bright = rng() < 0.38, t0 = any(0.03, 0.5);
    ridges.push({ bright, w: bright ? any(0.8, 2) : any(0.5, 1.3), pts: down(a, t0, Math.min(0.98, t0 + any(0.25, 0.6)), 0.03) });
  }
  const lava = LAVA_RUNS.map(([path, w]) => ({ w, pts: path.map(([x, y]) => onSlope([(x - cx) / SCALE, (y - cy) / SCALE])) }));
  for (const [a, t0, t1, w] of [[3.5, 0, 0.42, 1.4], [4.6, 0.02, 0.6, 1.6], [5.6, 0, 0.34, 1.2]]) lava.push({ w, pts: down(a, t0, t1, 0.05) });
  const road = chaikin(ROAD, 2, false).map(onSlope);
  return (marks = { ridges, lava, road, door: onSlope([5, 16.8]) });
}
