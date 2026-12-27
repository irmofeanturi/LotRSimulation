/** Zeichnungen der Entdeckungen im Nebelgebirge. (0, 0) ist die Mitte der Grundlinie, Maße in Daten-Pixeln. */

import { TONE as T, blob, chaikin, fx, ribbon } from "../../hires_art.js";
import { line, offset, shape, smoke } from "../../hires_kit.js";
import { any, BLACK, blocks, ember, fall, folk, GREY, HAZE, ibex, PALE, pony, RED, rib, SOFT, THIN, VEIL, windpine, wings } from "./motive_basis.js";

const FADE = fx({ a: 0.9, feather: 0.6 });

// ---------------------------------------------------------------------------------------------- Osthang und Hoher Pass
/** Horst der Adler: eine Platte hoch in der Wand, darauf das Nest, ringsum nur Luft. */
export function eyrie(p) {
  rib(p, [[-8, -3], [-6, -8], [-4.4, -9.6], [-3, -13.4], [-1.2, -12], [0.4, -9.2], [6.4, -8.8], [7, -6], [8.6, -2]], 1, GREY, { snow: 0.1 });
  p.add(0, T.ROCK_L, [[-1.4, -9.2], [0.6, -9.7], [6.2, -9.2], [6.8, -8.7], [5.4, -8.3], [-0.6, -8.4]]);
  p.add(1, T.ROCK_D, [[-0.6, -8.4], [5.4, -8.3], [6.8, -8.7], [6.2, -7.4], [3.4, -6.2], [0.6, -6.8]], THIN);
  p.group(); // Reisig
  for (let i = 0; i < 22; i++) { const a = any(p, -1, 1); line(p, i % 2, i % 3 ? T.BARK_D : T.BARK_L, [[3.4 + a * 2 - 0.7, -9.1 - (1 - a * a) * 0.2 + any(p, -0.25, 0.2)], [3.4 + a * 2 + 0.7, -9.2 + any(p, -0.35, 0.15)]], 0.14, 0.05); }
  p.group(); // sitzender Adler im Umriss, Schwingen halb geöffnet
  p.add(0, T.BARK_D, chaikin([[1.6, -9.4], [1.2, -11.2], [1.9, -12.6], [2.6, -13], [3.1, -12.7], [2.8, -12.1], [3.2, -11.2], [2.8, -9.8], [2.2, -9.2]], 1));
  p.add(1, T.BARK, [[1.6, -9.6], [1.35, -11.1], [2, -11.9], [2.3, -10.6]]);
  p.add(1, T.GOLD_D, [[3, -12.8], [3.45, -12.5], [2.95, -12.4]]);
  wings(p, -5.6, -15.4, 6.4, 1); wings(p, 6.6, -14.8, 3.6, -1);
}

// ---------------------------------------------------------------------------------------------- Moria
/** Kheled-zâram: tiefblaues Oval ohne Welle, darin stehen am Tag die Sterne. */
export function mirrormere(p) {
  const ring = (k) => chaikin([[-7.2, 0.5], [-6.2, -0.7], [-4.1, -1.2], [-2.6, -2.1], [0.4, -1.9], [2.2, -2.3], [5, -1.5], [7.5, -0.9], [6.8, 0.3], [5.2, 0.9], [3.4, 1.9], [0.8, 1.7], [-1.4, 2.2], [-3.6, 1.4], [-5.6, 1.3]].map(([x, y]) => [x * k, y * k]), 2);
  p.group();
  p.add(0, T.GRASS, ring(1.13), SOFT);
  p.add(1, T.INK, ring(1.02), THIN);
  p.add(2, T.ROOF_BD, ring(0.99));
  p.add(3, T.TOWER_D, ring(0.86), HAZE);
  // Die Berge kopfüber, nur als Hauch
  p.add(4, T.ROOF_B, [[-4.6, -1.5], [-2.9, 0.6], [-1.6, -1], [0.4, 1.2], [2, -1.2], [3.6, 0.2], [4.6, -1.6], [0, -2]], fx({ a: 0.35 }));
  for (const [x, y, r] of [[-3.2, 0.9, 0.13], [-1.9, 1.3, 0.1], [-0.6, 1.05, 0.15], [0.7, 1.45, 0.1], [1.7, 0.95, 0.14], [2.9, 1.1, 0.1], [0.3, 0.45, 0.1]]) p.add(5, T.SNOW, [[x - r * 0.6, y], [x, y - r], [x + r * 0.6, y], [x, y + r]]); // sieben Sterne
  blocks(p, -6.4, 1.6, 1.6, 0.4, 5, GREY, 0.4); blocks(p, 6.6, -1.7, 1.2, 0.3, 4, GREY, 0.35);
}

/** Schattenbachtreppe: Der Bach fällt neben dem Steig in vielen Stufen ins Tal. */
export function dimrillStair(p) {
  rib(p, [[-6.8, -4], [-5.4, -8.4], [-4.2, -9.6], [-3, -13.8], [-1.6, -11.6], [-0.4, -10], [1.4, -10.8], [3, -11.4], [4.6, -7.8], [6, -6.8], [7.2, -3]], 1.6, GREY, { snow: 0.12, fade: 0.45 });
  const run = [[-0.4, -10.2], [-0.7, -8.4], [0.3, -7.8], [0.1, -5.9], [1.2, -5.2], [0.9, -3.2], [1.9, -2.6], [1.7, -0.6]];
  for (let i = 0; i < run.length - 1; i += 2) fall(p, [run[i], run[i + 1]], 0.7 + i * 0.09, 0.85 + i * 0.1);
  for (let i = 1; i < run.length - 1; i += 2) { p.group(); p.add(0, T.WATER_L, ribbon([run[i], run[i + 1]], 0.55, 0.6), VEIL); }
  p.group();
  const step = [[-1.6, -9.4], [-2.3, -7.6], [-1.1, -6.2], [-1.9, -4.4], [-0.5, -3], [-1.3, -1.4], [0, 0.6]];
  for (let s = 0; s < step.length - 1; s++) for (let i = 0; i < 6; i++) { const t = i / 6, x = step[s][0] + (step[s + 1][0] - step[s][0]) * t, y = step[s][1] + (step[s + 1][1] - step[s][1]) * t, w = 0.3 + s * 0.05; p.add(0, i % 2 ? T.STONE_L : T.STONE, [[x - w, y], [x + w, y - 0.05], [x + w, y + 0.17], [x - w, y + 0.2]]); }
}

// ---------------------------------------------------------------------------------------------- Hochlagen
/** Gletscher: Firnmulde zwischen zwei Graten, Zunge mit Spalten, davor Moräne und Schmelzbach. */
export function glacier(p) {
  rib(p, [[-15, -6], [-12, -13], [-9.4, -16], [-7.4, -12.5], [-5, -14.5], [-2.6, -18.5], [0.4, -15.4], [3, -17.4], [6.2, -13], [9.6, -14.8], [12.4, -9], [15, -4]], -1, GREY, { snow: 0.42, fade: 0.75 });
  const L = chaikin([[-7.6, -11.6], [-5.8, -8.4], [-3.6, -5.8], [-2.6, -3.2], [-1.9, -0.8]], 2, false), R = chaikin([[7.4, -11.4], [5.4, -8.2], [3.8, -5.6], [3.4, -3], [2.9, -0.6]], 2, false);
  const at = (t, u) => { const i = Math.min(L.length - 1, Math.round(t * (L.length - 1))); return [L[i][0] + (R[i][0] - L[i][0]) * u, L[i][1] + (R[i][1] - L[i][1]) * u + Math.sin(u * Math.PI) * 0.9 * t]; };
  p.add(0, T.SNOW, [...L, [-0.6, 0.3], [0.8, 0.6], [2, 0.2], ...R.slice().reverse(), [4, -12.6], [0, -12], [-4, -12.8]], FADE);
  p.add(1, T.SNOW_S, [...Array.from({ length: 9 }, (_, i) => at(i / 8, 0.72)), ...Array.from({ length: 9 }, (_, i) => at(1 - i / 8, 1))], SOFT);
  for (let i = 0; i < 13; i++) { const t = 0.22 + i * 0.06, a = any(p, 0.06, 0.4), b = a + any(p, 0.25, 0.5); line(p, 2, i % 3 ? T.ROOF_B : T.SNOW_S, [at(t, a), at(t, (a + b) / 2).map((v, k) => v + (k ? 0.22 : 0)), at(t, Math.min(0.95, b))], 0.16, 0.05, THIN); }
  p.add(3, T.ROOF_BD, chaikin([[-0.5, 0.35], [0.1, -0.5], [0.9, -0.55], [1.4, 0.4]], 1)); // Gletschertor
  blocks(p, -3.4, 0.2, 2, 0.7, 9, GREY, 0.45); blocks(p, 4.2, 0.4, 1.8, 0.7, 8, GREY, 0.45);
  p.group(); line(p, 0, T.WATER_L, chaikin([[0.5, 0.4], [0.9, 1.3], [0.2, 2.2], [0.8, 3.2]], 2, false), 0.4, 0.2, SOFT);
}

/** Orkpforte: verborgener Hinterausgang, davor Knochen, Messer und Stofffetzen. */
export function backDoor(p) {
  rib(p, [[-6, -2], [-4.2, -5.4], [-2, -7.4], [0.6, -6.6], [2.8, -5], [5.6, -1.6]], 0.8, BLACK);
  p.add(0, T.INK, [[-1.5, 0.1], [-1.35, -2.3], [-0.6, -3.4], [0.5, -3.1], [1.2, -1.9], [1.35, 0.2]]);
  p.add(1, T.TOWER_M, [[0.1, 0.1], [0.2, -2.9], [0.5, -3.1], [1.2, -1.9], [1.35, 0.2]], THIN); // angelehnte Steintür
  line(p, 2, T.BARK_D, [[-1.6, -2.2], [0.3, -3.5], [1.4, -1.9]], 0.22, 0.16);
  blocks(p, -3, 0.5, 1.6, 0.4, 6, BLACK, 0.5); blocks(p, 3, 0.4, 1.5, 0.4, 5, BLACK, 0.45);
  for (const [x, y] of [[-0.6, 0.7], [0.5, 1], [1.7, 0.8]]) line(p, 0, T.STONE_L, [[x - 0.35, y], [x + 0.35, y - 0.12]], 0.12, 0.09);
  for (const x of [-0.9, 0.1, 0.9]) p.add(1, T.GOLD, [[x, 0.62], [x + 0.09, 0.52], [x + 0.18, 0.62], [x + 0.09, 0.72]]); // Messingknöpfe
}

/** Verkohlte Tannen auf der Lichtung über dem Abgrund, Asche im Kreis. */
export function burntFirs(p) {
  p.group(); p.add(0, T.ASH, blob(0, 0, 6.2, 1.7, 18, p.rng, 0.12), HAZE);
  for (const [x, y, h, k] of [[-4.2, -0.6, 7.4, -0.2], [-1.6, 0.2, 9.2, 0.15], [1.2, -0.5, 8.1, 0.05], [3.8, 0.4, 6.6, 0.4], [5, -0.7, 4, -0.5]]) {
    p.group();
    line(p, 0, T.MORD_D, [[x, y], [x + k * 0.5, y - h * 0.5], [x + k, y - h]], 0.62, 0.1);
    for (let i = 0; i < 9; i++) { const t = 0.3 + i * 0.075, s = i % 2 ? 1 : -1, r = (1 - t) * h * any(p, 0.18, 0.42); line(p, 1, i % 4 ? T.MORD_D : T.PINE_D, [[x + k * t, y - h * t], [x + k * t + s * r * 0.6, y - h * t + r * 0.12], [x + k * t + s * r, y - h * t + r * 0.45]], 0.2, 0.04); }
    line(p, 2, T.ASH, [[x - 0.12, y - 0.2], [x - 0.1 + k * 0.3, y - h * 0.4]], 0.14, 0.05);
  }
  p.group(); for (let i = 0; i < 14; i++) { const x = any(p, -5.6, 5.6), y = any(p, -0.6, 1.2); line(p, 0, T.MORD_M, [[x - 0.3, y], [x + 0.3, y + any(p, -0.2, 0.2)]], 0.14, 0.05); }
}

/** Beorninger am Hohen Pass: Balkenschranke, Wachhütte, zwei Männer mit Äxten und Speer. */
export function beornings(p) {
  p.group(); const hut = [[-5.6, 0], [-5.5, -2.4], [-1.7, -2.4], [-1.6, 0]];
  shape(p, 0, T.BARK, hut, 0.12); for (const y of [-0.6, -1.2, -1.8]) line(p, 2, T.BARK_D, [[-5.5, y], [-1.7, y]], 0.09);
  p.add(3, T.INK, [[-3, 0], [-3, -1.8], [-2.1, -1.8], [-2.1, 0]]);
  shape(p, 4, T.MOSS, [[-6.3, -2.1], [-5.3, -4.1], [-2, -4.2], [-1, -2.1], [-3.6, -2.3]], 0.12); p.add(6, T.LEAF_D, [[-3.5, -4.15], [-2, -4.2], [-1, -2.1], [-3.2, -2.3]], THIN);
  line(p, 6, T.BARK_L, [[-5.6, -4.6], [-5.1, -3.9], [-4.6, -4.7]], 0.16, 0.08); // Bärentatzen-Holz am First
  smoke(p, -4.4, -4.4, 0.5); p.group();
  for (const x of [0.2, 5.2]) shape(p, 0, T.BARK_D, [[x - 0.2, 0.4], [x - 0.16, -1.9], [x + 0.18, -1.9], [x + 0.22, 0.4]], 0.08);
  line(p, 2, T.BARK_L, [[-0.4, -1.1], [5.9, -1.5]], 0.32, 0.24);
  folk(p, 1.6, 0.7, 0.24, 1, { cloak: T.BARK, spear: true, hair: T.THATCH_D }); folk(p, 3.6, 0.3, 0.25, -1, { cloak: T.EARTH, staff: true, hair: T.BARK_D });
}

/** Wachloch der Orks: Schlitz im Fels, Stangen mit Fetzen, ein Feuer, das von unten nicht zu sehen ist. */
export function orcWatch(p) {
  rib(p, [[-4.6, -2], [-3.4, -6.2], [-1.8, -8.4], [-0.4, -7], [1.4, -7.6], [3, -4.4], [4.6, -1.4]], 0.6, BLACK);
  p.add(0, T.INK, [[-1.9, -3.6], [-1, -4.6], [1, -4.5], [1.9, -3.5], [0.6, -3.1], [-1, -3.1]]);
  p.add(1, T.LAVA, blob(0.2, -3.6, 0.7, 0.35, 9, p.rng, 0.1), HAZE);
  for (const [x, y, h] of [[-2.2, -5.4, 3], [2.1, -5, 2.5]]) { line(p, 2, T.BARK_D, [[x, y], [x + 0.2, y - h]], 0.16, 0.1); p.add(3, T.MORD_M, [[x + 0.2, y - h], [x + 1.2, y - h + 0.2], [x + 0.8, y - h + 0.6], [x + 1.3, y - h + 1.1], [x + 0.25, y - h + 1]]); }
  for (const [x, y] of [[-0.9, -3.2], [0.9, -3.15]]) folk(p, x, y, 0.17, x < 0 ? -1 : 1, { cloak: T.MORD_M, pose: "hocken", spear: true });
}

// ---------------------------------------------------------------------------------------------- Rothornpass und Moria
/** Lager unter der Felswand am Caradhras: verwehter Halbkreis, Reisigfeuer, neun Gestalten dicht beisammen. */
export function redhornCamp(p) {
  rib(p, [[-7, -2.4], [-5.2, -7], [-3, -9.2], [-0.8, -8], [1.6, -10.2], [3.8, -6.8], [6.6, -2]], 0.4, RED, { snow: 0.16 });
  p.add(0, T.SNOW, chaikin([[-6.4, 0.3], [-4.6, -1.2], [-3.4, -0.4], [0, 0.1], [3.2, -0.5], [4.9, -1.5], [6.4, 0.2], [3, 1.2], [-2.4, 1.3]], 2), SOFT);
  p.add(1, T.SNOW_S, chaikin([[3.2, -0.4], [4.9, -1.4], [6.3, 0.2], [4, 0.7]], 1), SOFT);
  ember(p, 0.1, 0.5, 0.75);
  [[-2.8, -0.1, 0.22, 1, T.STONE], [-2, -0.4, 0.15, 1, T.BARK], [-1.2, -0.6, 0.15, 1, T.LEAF_D], [-0.4, -0.7, 0.15, 1, T.EARTH], [0.5, -0.7, 0.15, -1, T.BARK_L], [1.4, -0.5, 0.23, -1, T.ROOF_RD], [2.3, -0.2, 0.23, -1, T.PINE_D]].forEach(([x, y, k, s, cloak]) => folk(p, x, y, k, s, { cloak, pose: "hocken" }));
  folk(p, 3.3, 0.5, 0.18, -1, { cloak: T.ROCK_D, hair: T.ROOF_RD }); folk(p, -3.6, 0.6, 0.23, 1, { cloak: T.LEAF_M, hair: T.THATCH });
}

/** Gedenkstein für Celebrían am Passweg: schmale Elbenstele, davor frische Zweige im Schnee. */
export function celebrian(p) {
  blocks(p, 0, 0.4, 2.6, 0.5, 9, PALE, 0.42);
  shape(p, 0, T.STONE_L, chaikin([[-0.7, 0.2], [-0.62, -3.4], [-0.3, -4.6], [0.05, -5.2], [0.4, -4.5], [0.66, -3.3], [0.74, 0.2]], 1), 0.09);
  p.add(2, T.STONE, [[0.15, 0.2], [0.1, -5], [0.4, -4.5], [0.66, -3.3], [0.74, 0.2]], THIN);
  line(p, 3, T.ROOF_B, chaikin([[-0.25, -0.8], [0.2, -1.8], [-0.2, -2.8], [0.05, -3.9]], 2, false), 0.1, 0.05);
  for (const [y, s] of [[-1.5, 1], [-2.3, -1], [-3.2, 1]]) p.add(4, T.STONE, [[0, y], [s * 0.3, y - 0.25], [s * 0.1, y - 0.4]]);
  p.group(); for (let i = 0; i < 6; i++) { const x = any(p, -1.5, 1.4); line(p, i % 2, i % 3 ? T.PINE_D : T.MALL_L, [[x, 0.7], [x + any(p, -0.5, 0.5), 0.4]], 0.17, 0.05); }
  line(p, 2, T.BARK_D, [[1.8, 0.9], [2.4, -0.3], [3.2, 0.5]], 0.14, 0.1); // zerbrochene Deichsel
}

/** Stufenfall des Sirannon: eine Felsstufe, die Treppe daneben, vom Bach nur noch ein Rinnsal. */
export function stairFalls(p) {
  rib(p, [[-6.8, -1.6], [-5.4, -5.4], [-3, -6.4], [-1, -5.6], [1.4, -6.2], [4, -6.8], [6.4, -2]], 0.8, GREY);
  fall(p, [[-0.6, -5.8], [-0.4, -4], [-0.8, -2.2], [-0.5, 0]], 0.18, 0.24);
  p.group(); p.add(0, T.ROCK_D, [[-1.7, -5.6], [0.7, -5.8], [0.9, 0], [-2, 0.1]], HAZE);
  for (let i = 0; i < 13; i++) { const x = 4.6 - i * 0.2, y = 0.3 - i * 0.48, w = 0.72 - i * 0.018; p.add(1, i % 4 === 2 ? T.STONE : T.STONE_L, [[x - w, y], [x + w, y - 0.04], [x + w + 0.04, y + 0.3], [x - w, y + 0.34]]); p.add(2, T.ROCK_D, [[x - w, y + 0.2], [x + w, y + 0.17], [x + w, y + 0.3], [x - w, y + 0.34]], THIN); }
  blocks(p, -0.6, 0.5, 2.4, 0.4, 10, GREY, 0.36);
}

/** Alte Straße der Elben von Hulsten: Stechpalme, Meilenstein, halb überwachsene Platten. */
export function hollyStone(p) {
  p.group(); for (let i = 0; i < 9; i++) { const x = -3.6 + i * 0.9, y = 0.5 + Math.sin(i * 0.8) * 0.3; p.add(0, i % 3 ? T.STONE : T.STONE_L, [[x, y], [x + 0.75, y - 0.1], [x + 0.85, y + 0.3], [x + 0.1, y + 0.42]], THIN); }
  p.group(); line(p, 0, T.BARK_D, [[1.8, 0.1], [1.7, -1.6], [1.9, -3.2]], 0.4, 0.15);
  for (const [x, y, r] of [[1.2, -2.2, 0.95], [2.6, -2.4, 0.95], [1.9, -3.4, 1.15], [1.9, -4.5, 0.75]]) { p.add(1, T.PINE_D, blob(x + 0.1, y + 0.1, r, r * 0.8, 13, p.rng, 0.25)); p.add(2, T.LEAF_D, blob(x - 0.2, y - 0.16, r * 0.7, r * 0.52, 11, p.rng, 0.3)); }
  for (let i = 0; i < 9; i++) p.add(3, T.ROOF_R, blob(1.9 + any(p, -1.3, 1.1), -3.1 + any(p, -1.2, 1.1), 0.1, 0.1, 6, p.rng, 0));
  p.group(); shape(p, 0, T.STONE_L, [[-1.7, 0.4], [-1.8, -1.9], [-1.4, -2.7], [-0.8, -2.4], [-0.6, 0.4]], 0.09); p.add(2, T.STONE, [[-1.1, 0.4], [-1, -2.5], [-0.8, -2.4], [-0.6, 0.4]], THIN);
  line(p, 3, T.ROCK_D, [[-1.5, -1.8], [-1.25, -2.1], [-1.1, -1.7]], 0.08); line(p, 3, T.ROCK_D, [[-1.5, -1.2], [-1.05, -1.25]], 0.07);
}

/** Azanulbizar: Hügel der verbrannten Zwerge, alte Stümpfe, geborstene Helme und eine Reihe behauener Steine. */
export function pyres(p) {
  p.group(); p.add(0, T.ASH, blob(0, 0.2, 5, 1.3, 16, p.rng, 0.12), HAZE);
  const m = chaikin([[-3.8, 0.4], [-2.4, -1.2], [-0.4, -2], [1.7, -1.4], [3.9, 0.4]], 2), f = fx({ foot: { y: 0.7, len: 1.7 } });
  p.add(1, T.HILL_D, m, f); p.add(2, T.MOSS, chaikin([[-3, 0], [-2.2, -1.1], [-0.4, -1.9], [0, -1], [-1, 0.2]], 1), f);
  for (const [x, y, h] of [[-2.7, 0.5, 1.2], [-1.5, 0.7, 1.5], [-0.2, 0.8, 1.9], [1.1, 0.7, 1.4], [2.3, 0.5, 1.1]]) { p.group(); shape(p, 0, T.STONE, [[x - 0.3, y], [x - 0.3, y - h * 0.8], [x, y - h], [x + 0.3, y - h * 0.8], [x + 0.3, y]], 0.08); p.add(2, T.ROCK_D, [[x + 0.05, y], [x, y - h], [x + 0.3, y - h * 0.8], [x + 0.3, y]], THIN); line(p, 3, T.ROCK_D, [[x - 0.18, y - h * 0.5], [x, y - h * 0.65], [x + 0.18, y - h * 0.5]], 0.06); }
  for (const x of [-4.5, 4.3, 5]) { p.group(); shape(p, 0, T.BARK, [[x - 0.4, 0.4], [x - 0.28, -0.5], [x + 0.26, -0.6], [x + 0.4, 0.4]], 0.07); p.add(2, T.BARK_L, blob(x, -0.54, 0.28, 0.11, 9, p.rng, 0.1)); }
}

/** Quelle des Silberlaufs: gefasstes Becken im Gras, das Wasser läuft über die Kante. */
export function silverlode(p) {
  p.group(); p.add(0, T.GRASS_L, blob(0, 0, 3.6, 1.2, 15, p.rng, 0.15), HAZE);
  p.add(1, T.STONE_L, blob(-0.4, -0.2, 1.75, 0.82, 15, p.rng, 0.07)); p.add(2, T.ROCK_D, blob(-0.36, -0.2, 1.4, 0.58, 15, p.rng, 0.06), THIN); p.add(3, T.WATER_L, blob(-0.4, -0.16, 1.3, 0.48, 15, p.rng, 0.05));
  for (const r of [0.35, 0.7]) p.add(4, T.FOAM, [...blob(-0.5, -0.18, r, r * 0.36, 12, p.rng, 0), ...blob(-0.5, -0.18, r - 0.09, (r - 0.09) * 0.36, 12, p.rng, 0).reverse()], THIN);
  line(p, 5, T.WATER_L, chaikin([[0.9, 0], [1.6, 0.35], [2.1, 0.2], [3.2, 0.7]], 2, false), 0.36, 0.2); line(p, 6, T.FOAM, [[1, 0.05], [1.6, 0.38]], 0.12, 0.05);
  blocks(p, -1.9, 0.4, 0.9, 0.2, 5, PALE, 0.35);
  p.group(); for (let i = 0; i < 9; i++) { const x = any(p, -3, 2.6); line(p, 0, T.LEAF_M, [[x, 0.7], [x + any(p, -0.3, 0.3), -0.1]], 0.1, 0.03); }
}

/** Ursprung der Nimrodel: Sie fällt in drei Schleiern vom Hang. */
export function nimrodel(p) {
  rib(p, [[-5, -2], [-3.8, -7], [-2, -8.6], [-0.4, -7.4], [1.4, -9.4], [3, -6], [4.8, -1.6]], 0.6, GREY);
  fall(p, [[-0.4, -7.5], [-0.5, -5.2]], 0.5, 0.9); fall(p, [[-0.2, -5], [0.2, -2.9]], 0.9, 1.3); fall(p, [[0.4, -2.7], [0.6, 0]], 1.2, 1.6);
  blocks(p, -1.6, 0.2, 1.4, 0.4, 6, GREY, 0.4); blocks(p, 2.6, 0.3, 1.2, 0.3, 5, GREY, 0.4);
  windpine(p, -3.4, 0.6, 3.4, 0.12); windpine(p, 3.9, 0.7, 2.9, 0.18);
}

// ---------------------------------------------------------------------------------------------- Norden und Westen
/** Rhudaurs Turm auf dem Sporn: geborstener Rundturm mit Mauerrest. */
export function rhudaur(p) {
  rib(p, [[-7.6, -1], [-5.4, -3.6], [-3, -4.6], [0, -4.2], [3, -4.9], [5.6, -3], [7.8, -0.6]], 1, GREY);
  p.group();
  shape(p, 0, T.ROCK_M, [[-2.1, -4.2], [-1.9, -8.6], [-1.6, -11.4], [-1, -11.1], [-0.7, -12], [-0.2, -10.4], [0.4, -9.8], [0.7, -8], [1.4, -7.4], [1.8, -4.3]], 0.12);
  p.add(2, T.ROCK_D, [[0, -4.2], [-0.2, -10.4], [0.4, -9.8], [0.7, -8], [1.4, -7.4], [1.8, -4.3]]);
  for (let i = 0; i < 9; i++) { const y = -4.9 - i * 0.65, x = any(p, -1.7, -0.2); line(p, 3, T.HATCH, [[x, y], [x + any(p, 0.4, 0.9), y - 0.03]], 0.08); }
  p.add(4, T.INK, [[-1.2, -7.2], [-1.2, -8.1], [-0.95, -8.4], [-0.7, -8.1], [-0.7, -7.2]]);
  p.group(); shape(p, 0, T.ROCK_M, [[2.4, -4.5], [2.5, -6.4], [3.2, -6.6], [3.4, -5.8], [4.1, -5.7], [4.4, -4.9], [5.2, -4.7], [5.4, -3.2]], 0.1); shape(p, 0, T.ROCK_M, [[-5.2, -3.4], [-5, -5], [-4.2, -5.2], [-3.8, -4.6], [-2.8, -4.4]], 0.1);
  blocks(p, 3.6, -2.4, 2.4, 0.7, 10, GREY, 0.5); blocks(p, -4, -2.2, 1.6, 0.5, 6, GREY, 0.42);
  p.add(0, T.MOSS, blob(-1.5, -4.6, 0.9, 0.35, 9, p.rng, 0.25), THIN);
}

/** Trollhöhle in den Ettenöden: Loch unter überhängendem Fels, abgenagte Knochen, eine Gestalt im Dunkel. */
export function trollHole(p) {
  rib(p, [[-6, -1.4], [-4.8, -4.8], [-2.4, -7], [0.4, -6.2], [2.8, -6.6], [4.6, -3.8], [6, -1]], 0.8, BLACK);
  p.add(0, T.INK, chaikin([[-3, 0.2], [-2.8, -2.8], [-1.2, -4.4], [1, -4], [2.3, -2.4], [2.6, 0.2]], 1));
  p.add(1, T.ROCK_D, chaikin([[-1.3, 0.1], [-1.5, -1.9], [-0.9, -2.8], [-0.4, -3.4], [0.2, -3.2], [0.4, -2.6], [1, -1.9], [0.9, 0.1]], 1), THIN); // nur ein Umriss
  line(p, 2, T.ROCK_D, [[0.9, -2], [1.4, -1], [1.2, -0.1]], 0.5, 0.35, THIN);
  for (let i = 0; i < 8; i++) { const x = any(p, -3.4, 3.4), y = any(p, 0.5, 1.2), d = any(p, -0.25, 0.25); line(p, 3, T.STONE_L, [[x - 0.4, y - d], [x + 0.4, y + d]], 0.13, 0.1); }
  blocks(p, -4, 0.6, 1.4, 0.3, 6, BLACK, 0.55); blocks(p, 4, 0.5, 1.2, 0.3, 5, BLACK, 0.5);
}

/** Bergsee im Kar, noch mit Eis am Schattenufer. */
export function tarn(p) {
  const r = (k) => chaikin([[-5.4, 0.3], [-4.4, -1], [-2.2, -1.6], [0.8, -1.4], [3.4, -1.8], [5.6, -0.6], [4.6, 0.7], [2, 1.1], [-0.6, 1.6], [-3.6, 1.2]].map(([x, y]) => [x * k, y * k]), 2);
  p.group(); p.add(0, T.ROCK_D, r(1.1), SOFT); p.add(1, T.ROOF_BD, r(1)); p.add(2, T.WATER, r(0.82), HAZE);
  p.add(3, T.SNOW, chaikin([[-1, -1.5], [0.8, -1.4], [3.4, -1.75], [5.5, -0.6], [4, -0.5], [2.8, -0.9], [1.2, -0.7]], 1), VEIL);
  line(p, 4, T.ROOF_B, [[1.2, -0.65], [2.2, -0.4], [3.4, -0.75]], 0.1, 0.04, THIN);
  for (const [x, y] of [[-2.6, 0.2], [-0.8, 0.7], [1, 0.4]]) line(p, 4, T.WATER_L, [[x - 0.8, y], [x, y - 0.08], [x + 0.8, y]], 0.11, 0.03);
  blocks(p, -4.4, 0.9, 1.6, 0.4, 8, GREY, 0.45); blocks(p, 4.4, 0.9, 1.2, 0.3, 6, GREY, 0.38);
}

/** Tosender Fall oberhalb von Bruchtal. */
export function bruinenFall(p) {
  rib(p, [[-6.4, -2.4], [-5, -6.8], [-3, -8.4], [-1.2, -7.6], [1.2, -7.8], [3, -9.2], [5, -6], [6.6, -2]], 0.8, GREY);
  p.add(0, T.ROCK_D, [[-1.3, -7.6], [1.3, -7.7], [1.8, 0], [-1.7, 0]], HAZE);
  fall(p, [[0, -7.8], [-0.2, -5.6], [0.3, -3.6], [0, 0]], 1, 2); 
  p.add(4, T.MIST, blob(0, 0, 2.8, 1.1, 14, p.rng, 0.1), HAZE);
  for (const [x, y, h, k] of [[-4.6, 0.7, 4.4, 0.05], [-3.2, 1, 3.3, 0.08], [3.6, 0.8, 4, 0.06], [4.9, 0.5, 3, 0.1], [-2.5, -7.6, 2, 0.2]]) windpine(p, x, y, h, k);
}

/** Steinböcke auf dem Grat, einer hält Wache. */
export function ibexes(p) {
  rib(p, [[-6.4, -0.8], [-4.8, -2.4], [-2.6, -2.8], [-0.4, -3.9], [1.4, -5.4], [2.6, -5], [4.2, -2.6], [6.2, -0.6]], 1, GREY);
  ibex(p, 1.8, -5, 0.2, 1); ibex(p, -2.7, -2.6, 0.18, -1, { graze: true, coat: T.BARK }); ibex(p, -0.4, -0.2, 0.18, 1, { graze: true }); ibex(p, 3.7, -0.3, 0.13, -1, { coat: T.SAND_D });
}

/** Felsnadeln: schmale Türme, vom Frost gespalten. */
export function needles(p) {
  rib(p, [[-7, -2], [-6, -8], [-5.4, -9.4], [-4.8, -5.4], [-4, -6.2], [-3.2, -13.4], [-2.4, -14.2], [-1.6, -7], [-0.8, -6.4], [0.2, -11], [0.9, -11.6], [1.7, -5.8], [2.6, -5], [3.3, -8.6], [3.9, -8.9], [4.8, -4.4], [7, -1.6]], 1, GREY, { snow: 0.06, fade: 0.5 });
  blocks(p, -1, 0.6, 5, 0.7, 14, GREY, 0.5);
}

// ---------------------------------------------------------------------------------------------- Süden
/** Isenquelle: Mehrere Bäche fallen über die dunkle Wand von Nan Curunír. */
export function isenSprings(p) {
  rib(p, [[-6, -2], [-4.4, -7.4], [-2.4, -8.8], [-0.6, -7.6], [1.6, -8.6], [3.6, -7], [6, -2]], 0.6, BLACK);
  fall(p, [[-2.2, -7.4], [-2, -4.6], [-1.1, -2], [-0.3, 0]], 0.32, 0.6); fall(p, [[1.4, -7.2], [1.2, -3.8], [0.5, -1.6], [0, 0.1]], 0.4, 0.75); fall(p, [[3, -6], [2.7, -3.4], [1.5, -1], [0.5, 0.2]], 0.22, 0.4);
  blocks(p, -2.6, 0.4, 1.6, 0.4, 7, BLACK, 0.4); blocks(p, 2.8, 0.5, 1.6, 0.3, 6, BLACK, 0.4);
}

/** Pfeiler der Weißen Hand am Weg nach Isengart, daneben Radspuren. */
export function whiteHand(p) {
  p.group(); for (const d of [-0.5, 0.5]) line(p, 0, T.EARTH, [[-4.6, 1 + d * 0.5], [-1, 0.9 + d * 0.5], [3.8, 0.6 + d * 0.5]], 0.2, 0.12, THIN);
  p.group(); shape(p, 0, T.TOWER_M, [[-0.95, 0.4], [-0.8, -4.4], [0.75, -4.4], [0.95, 0.4]], 0.11); p.add(2, T.TOWER_D, [[0.2, 0.4], [0.18, -4.4], [0.75, -4.4], [0.95, 0.4]]);
  for (const y of [-1.2, -2.8]) line(p, 3, T.INK, [[-0.88, y], [0.88, y - 0.05]], 0.07, 0.05, THIN);
  p.group(); const hand = [[-0.62, -4.3], [-0.72, -5.1], [-1.15, -5.6], [-1.02, -5.85], [-0.6, -5.55], [-0.6, -6.7], [-0.36, -6.75], [-0.28, -5.85], [-0.2, -7], [0.05, -7.02], [0.1, -5.85], [0.24, -6.8], [0.46, -6.76], [0.42, -5.7], [0.62, -6.3], [0.82, -6.2], [0.66, -5.1], [0.52, -4.3]];
  shape(p, 0, T.WHITE, hand, 0.08); p.add(2, T.WHITE_D, [[0.15, -4.3], [0.2, -5.6], [0.42, -5.7], [0.62, -6.3], [0.82, -6.2], [0.66, -5.1], [0.52, -4.3]]);
  p.add(3, T.ROOF_RD, [[0.24, -6.8], [0.46, -6.76], [0.45, -6.5], [0.25, -6.52]], THIN); // roter Fleck an der Fingerkuppe
  blocks(p, 1.8, 0.7, 1, 0.2, 4, BLACK, 0.35);
}

/** Schmuggler aus Dunland: zwei Packponys mit Fässern und Säcken, ein Späher voraus. */
export function smugglers(p) {
  p.group(); p.add(0, T.EARTH, ribbon(chaikin([[-6, 1], [-2.4, 0.5], [1.4, 0.7], [6, 0]], 2, false), 0.5, 0.3), SOFT);
  folk(p, 4.8, 0, 0.22, 1, { cloak: T.EARTH, pose: "gehen", staff: true, hair: T.BARK_D });
  folk(p, 2.6, 0.4, 0.21, 1, { cloak: T.BARK, pose: "gehen", pack: T.SAND_D, hair: T.BARK_D }); pony(p, 0, 0.6, 0.23, 1, T.BARK, T.THATCH_D);
  pony(p, -4, 0.8, 0.22, 1, T.BARK_L, T.BARK_D); folk(p, -6.4, 1, 0.22, 1, { cloak: T.PINE_D, pose: "gehen", spear: true, hair: T.BARK_D });
}
