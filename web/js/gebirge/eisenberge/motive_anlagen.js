/** Bauten und Orte der Eisenberge: Tore, Bergbau, Wege, Wasser. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { block, boden, kiefer, lore, pfad, pony, rauch, rost, schatten, stein, stufen, sturz, wand, zwerg } from "./motive_teile.js";

const GLUT = fx({ soft: true, a: 0.7 }), DURCH = fx({ a: 0.5 }), NASS = fx({ feather: 0.35, a: 0.8 }), ROT = fx({ feather: 0.4, a: 0.38 });

/** Großes Tor: Stirnwand aus dem Fels gehauen, sechs Pfeiler, Treppe, Wachen. */
function grossesTor(p) {
  wand(p, -1.5, 0.6, 15, 17, 0.12);
  p.group();
  rost(p, 3, -7.6, -8, 3, 6); rost(p, 3, 8, -7, 3, 5, T.ROOF_RD);
  // geglättete Stirnwand mit gestuftem Rand
  p.group();
  const stirn = [[-7.4, 0], [-7.1, -5.6], [-5.6, -5.7], [-5.5, -8], [-3.7, -8.1], [-3.6, -10.2], [3.6, -10.2], [3.7, -8.1], [5.5, -8], [5.6, -5.7], [7.1, -5.6], [7.4, 0]];
  shape(p, 0, T.STONE, stirn, 0.2);
  p.add(2, T.HATCH, [[2.6, 0], [2.4, -10.2], [3.6, -10.2], [3.7, -8.1], [5.5, -8], [5.6, -5.7], [7.1, -5.6], [7.4, 0]]);
  for (const [a, b, y] of [[-7.1, -5.6, -5.6], [-5.5, -3.7, -8], [-3.6, 3.6, -10.2], [3.7, 5.5, -8], [5.6, 7.1, -5.6]]) p.add(3, T.STONE_L, rect(a, y - 0.05, b, y + 0.38));
  for (let i = 0; i < 22; i++) { const x = (p.rng() - 0.5) * 12, y = -0.5 - p.rng() * (Math.abs(x) > 5.4 ? 4.6 : 7); p.add(3, T.HATCH, rect(x, y, x + 0.8, y + 0.08)); }
  // Winkelband
  for (let i = 0; i < 10; i++) line(p, 4, T.GOLD_D, [[-3.2 + i * 0.64, -9], [-2.88 + i * 0.64, -9.5], [-2.56 + i * 0.64, -9]], 0.12);
  // Pfeiler
  p.group();
  for (const x of [-6.2, -4.5, -2.9, 2.9, 4.5, 6.2]) { const h = Math.abs(x) > 6 ? 5 : Math.abs(x) > 4 ? 6.6 : 7.8; block(p, 0, x, 0, 0.86, h); block(p, 3, x, 0, 1.24, 0.55); block(p, 3, x, -h + 0.45, 1.24, 0.5); }
  sturz(p, 0, 0, 3.1, 5.2, { licht: T.WINDOW, tor: true, stufen: 3 });
  stufen(p, 0, 0, 6.2, 6, 0.36);
  for (const x of [-4.3, 4.3]) { p.group(); block(p, 0, x, 1.3, 1.1, 0.9); p.add(4, T.LAVA_H, blob(x, 0.1, 0.34, 0.5, 8, p.rng, 0.2)); p.add(3, T.GLOW, oval(x, 0.1, 1.5, 1.4, 14), GLUT); }
  pfad(p, [[0, 2], [0.6, 4.2], [-1.4, 6.4], [-0.6, 8.6]], 3.6, 1.2);
  zwerg(p, -2.6, 2.3, 2.5, 1, { geraet: "speer", rock: T.ASH, haar: T.THATCH_D }); zwerg(p, 2.7, 2.4, 2.4, -1, { geraet: "speer", rock: T.ASH });
  zwerg(p, 0.9, 4.6, 2.4, -1, { last: true, rock: T.ROOF_BD, arm: [0.2, -0.36] });
}

/** Quelle des Carnen: Das Wasser tritt aus einer Kluft und färbt die Sinterstufen rot. */
function carnenQuelle(p) {
  wand(p, 0.4, -1.4, 9.4, 10, 0.1);
  p.group();
  p.add(2, T.INK, chaikin([[-0.9, -2.4], [-1, -5], [-0.2, -7.6], [0.7, -5.2], [1, -2.4]], 1));
  rost(p, 2, -3.6, -6, 2.4, 4.6); rost(p, 2, 3.4, -6, 2.6, 4.6); rost(p, 2, 0, -7.8, 1.6, 3, T.ROOF_RD);
  // Sinterbecken, jedes fließt ins nächste
  const becken = [[0, -1.7, 2.3, 0.8], [-1.6, -0.1, 2.9, 0.95], [1.5, 1.7, 3.3, 1.05], [-0.8, 3.8, 3.7, 1.15]];
  becken.forEach(([x, y, rx, ry], i) => {
    p.group();
    const rand = blob(x, y, rx, ry, 15, p.rng, 0.1);
    p.add(0, T.ROOF_RD, rand.map(([a, b]) => [x + (a - x) * 1.13, y + (b - y) * 1.1 + 0.75]), NASS);
    shape(p, 1, T.ROOF_R, rand.map(([a, b]) => [x + (a - x) * 1.1, y + (b - y) * 1.12 + 0.16]), 0.1);
    p.add(3, T.SAND_D, rand.map(([a, b]) => [x + (a - x) * 1.05, y + (b - y) * 1.04]));
    p.add(4, T.WATER, rand.map(([a, b]) => [x + (a - x) * 0.93, y + (b - y) * 0.88 + 0.06])); p.add(5, T.ROOF_RD, rand.map(([a, b]) => [x + (a - x) * 0.8, y + (b - y) * 0.7 + 0.1]), ROT);
    p.add(6, T.WATER_L, blob(x - rx * 0.25, y - ry * 0.15, rx * 0.45, ry * 0.26, 9, p.rng, 0.2), DURCH);
    const n = becken[i + 1], fx0 = n ? lerp(x, n[0], 0.55) : x;
    for (let k = -1; k <= 1; k++) line(p, 7, k ? T.WATER_L : T.FOAM, [[fx0 + k * 0.45, y + ry * 0.8], [fx0 + k * 0.5, y + ry + 0.9]], 0.28, 0.16);
  });
  for (const [x, y, w] of [[-5.4, 1.2, 1.6], [5.7, 0.2, 1.9], [-4.6, 4.6, 1.2], [4.9, 4.4, 1.4]]) stein(p, 0, x, y, w, w * 0.7, [T.ROCK_L, T.ROCK_M, T.ROOF_RD]);
}

/** Seitenbach, der über eine rostige Wand fällt. */
function rostfall(p) {
  wand(p, -0.6, 0.4, 8, 12.6, 0.15);
  p.group();
  for (const [y, a, b] of [[-7.6, -2.2, 1.9], [-5, -3.6, 2.4], [-2.4, -4.2, 4.4]]) line(p, 2, T.HATCH, [[a, y + 0.5], [a * 0.4, y], [b * 0.5, y + 0.4], [b, y + 0.1]], 0.3, 0.1);
  p.add(3, T.ROOF_RD, [[-0.9, -10.4], [1, -10.2], [1.5, -7.6], [1.1, -6.4], [2.1, -4], [1.7, -2.6], [2.9, 0], [-2.4, 0], [-1.6, -2.8], [-2, -4.6], [-1, -6.6], [-1.4, -8.2]], NASS);
  const lauf = [[0, -10.6], [0.2, -8.2], [-0.3, -7.9], [-0.2, -5.4], [0.5, -5], [0.3, -2.4], [0, 0]];
  line(p, 4, T.WATER, lauf, 0.6, 1.3); for (const d of [-0.26, 0.03, 0.3]) line(p, 5, d ? T.WATER_L : T.FOAM, lauf.map(([a, b]) => [a + d, b]), 0.2, 0.32);
  p.add(6, T.WATER, blob(0.2, 0.7, 3.2, 1, 14, p.rng, 0.12), NASS); for (let i = 0; i < 6; i++) p.add(7, T.FOAM, blob((p.rng() - 0.5) * 3, 0.2 + p.rng() * 0.4, 0.45, 0.24, 8, p.rng, 0.2), DURCH);
  stein(p, 8, -3.2, 1.3, 1.7, 1.3); stein(p, 8, 3.5, 1.2, 1.5, 1.1, [T.ROCK_M, T.ROCK_D, T.ROOF_RD]);
}

/** Tagebau: fünf Sohlen in den Hang gestuft, Rampe, Winde und Loren. */
function tagebau(p) {
  p.group();
  const sohle = (k, y) => blob(0.4 * k, y, 15 - k * 2.5, 6.3 - k * 1.05, 22, p.rng, 0.09);
  p.add(0, T.ROCK_D, blob(0, -5, 16.2, 7, 22, p.rng, 0.1), fx({ feather: 2.4, a: 0.6 }));
  for (let k = 0; k < 5; k++) { // oben im Rund dunkle Wand, unten helle Kante
    const y = -5 + k * 0.62, r = sohle(k, y);
    p.add(1 + k * 4, k % 2 ? T.ROOF_RD : T.ROCK_D, r);
    p.add(2 + k * 4, k % 2 ? T.EARTH : T.ROCK_M, r.map(([a, b]) => [a * 0.97, y + (b - y) * 0.86 + 0.75]));
    p.add(3 + k * 4, T.SHADOW, [...r.filter(([, b]) => b < y).map(([a, b]) => [a, b]), ...r.filter(([, b]) => b < y).reverse().map(([a, b]) => [a * 0.95, b + 0.95])].length > 5 ? r.filter(([a, b]) => b < y && a < 4).concat(r.filter(([a, b]) => b < y && a < 4).reverse().map(([a, b]) => [a * 0.94, b + 1])) : r);
  }
  p.group(); p.add(0, T.INK, sohle(0, -4.4), fx({ feather: 1.2, a: 0.3 }));
  p.group();
  line(p, 0, T.EARTH, chaikin([[13.6, -1.6], [9.6, 0.2], [3.6, 0], [-3.4, -1.4], [-6.4, -3.2], [-3, -4.6], [2, -4]], 2, false), 1.2, 0.6, fx({ feather: 0.25, a: 0.85 }));
  p.add(1, T.WATER, blob(1.6, -2.4, 2.2, 0.55, 12, p.rng, 0.14), NASS); p.add(2, T.ROOF_RD, blob(1.6, -2.4, 2.1, 0.5, 12, p.rng, 0.14), ROT);
  // Winde am Rand
  p.group();
  for (const [a, b] of [[-9.4, -8.6], [-7.6, -8.4]]) line(p, 0, T.BARK_D, [[a, 0.6], [b, -4.6]], 0.34, 0.26);
  line(p, 1, T.BARK, [[-10.2, -3.6], [-8.5, -4.6], [-4.6, -5.6]], 0.36, 0.24); line(p, 2, T.INK, [[-4.7, -5.5], [-4.7, -2.2]], 0.1); shape(p, 2, T.BARK_L, rect(-5.2, -2.3, -4.2, -1.6), 0.08);
  shape(p, 3, T.BARK_L, oval(-8.6, -1.2, 0.8, 0.8, 10), 0.12); zwerg(p, -10.6, 0.9, 2.3, 1, { rock: T.THATCH_D, arm: [0.5, -0.5] });
  lore(p, 8.4, 0.7, 1.35); lore(p, 11.4, -0.4, 1.3); zwerg(p, 6.2, 1, 2.3, 1, { arm: [0.4, -0.48], beuge: 0.3 });
  zwerg(p, -2.2, -1.9, 1.9, -1, { geraet: "hacke" }); zwerg(p, 4.2, -3.2, 1.8, 1, { geraet: "hacke", rock: T.THATCH_D });
}

/** Hütte: drei Öfen am Hang, Blasebalg, Rauch, Schlacke. */
function huette(p) {
  wand(p, 0, -0.6, 12.4, 6.6, 0.3);
  for (const [x, h, w] of [[-6.8, 8.4, 4.2], [-0.6, 9.8, 4.6], [5.6, 7.6, 4]]) {
    p.group();
    schatten(p, x + 1, 0.1, w * 0.72, 0.7);
    shape(p, 1, T.STONE, [[x - w / 2, 0], [x - w * 0.42, -h * 0.4], [x - w * 0.28, -h * 0.45], [x - w * 0.24, -h], [x + w * 0.24, -h], [x + w * 0.28, -h * 0.45], [x + w * 0.42, -h * 0.4], [x + w / 2, 0]], 0.18);
    p.add(3, T.HATCH, [[x + w * 0.14, 0], [x + w * 0.06, -h], [x + w * 0.24, -h], [x + w * 0.28, -h * 0.45], [x + w * 0.42, -h * 0.4], [x + w / 2, 0]]);
    p.add(4, T.STONE_L, rect(x - w * 0.42, -h * 0.43, x + w * 0.4, -h * 0.4)); block(p, 4, x, -h + 0.5, w * 0.66, 0.6);
    for (let i = 0; i < 7; i++) p.add(4, T.HATCH, rect(x - w * 0.4 + p.rng() * w * 0.6, -0.4 - i * h * 0.05, x - w * 0.4 + p.rng() * w * 0.6 + 0.6, -0.3 - i * h * 0.05));
    p.add(5, T.INK, [[x - 0.8, 0], [x - 0.75, -1.5], [x, -2.1], [x + 0.75, -1.5], [x + 0.8, 0]]); p.add(6, T.LAVA, [[x - 0.55, 0], [x - 0.5, -1.1], [x, -1.6], [x + 0.5, -1.1], [x + 0.55, 0]]); p.add(7, T.LAVA_H, [[x - 0.3, 0], [x, -0.95], [x + 0.3, 0]]);
    p.add(8, T.GLOW, oval(x, 0.2, 2.2, 1, 14), GLUT);
    rauch(p, x, -h - 0.6, 1.2);
  }
  p.group(); // Gerinne, Roheisen, Schlacke
  line(p, 0, T.INK, [[-0.6, 0.2], [0.4, 1.6], [3.6, 2.2]], 0.5, 0.4); line(p, 1, T.LAVA_H, [[-0.6, 0.2], [0.4, 1.6], [3.6, 2.2]], 0.26, 0.16);
  for (let i = 0; i < 5; i++) shape(p, 2, T.ASH, rect(4 + i * 0.75, 1.9 + (i % 2) * 0.12, 4.55 + i * 0.75, 2.6), 0.08);
  for (let i = 0; i < 9; i++) stein(p, 3, -10 + p.rng() * 4, 0.9 + p.rng() * 1.3, 0.8, 0.6, [T.ASH, T.MORD_M, T.MORD_D]);
  zwerg(p, 2.4, 1.4, 2.4, -1, { geraet: "stange", rock: T.BARK, arm: [0.35, -0.4] }); zwerg(p, -3.6, 1.7, 2.4, 1, { rock: T.THATCH_D, last: true, beuge: 0.35 });
}

/** Stollenmund mit Halde, Gleis aus Bohlen. */
function stollen(p) {
  wand(p, -1.4, 0.4, 8, 8.4, 0.2);
  p.group();
  rost(p, 2, -3.4, -5, 1.8, 4); rost(p, 2, 2.8, -5, 1.4, 3.4, T.ROOF_RD);
  p.group(); p.add(0, T.ROCK_D, [[2.6, 0.6], [6.4, 0.4], [10.4, 1.8], [11, 4.4], [6.4, 4.8], [3.4, 3]], fx({ feather: 0.9, a: 0.95 })); p.add(1, T.ROOF_RD, [[3, 0.8], [6.2, 0.7], [9.2, 1.8], [8, 3.8], [5, 3]], fx({ feather: 0.8, a: 0.8 }));
  for (let i = 0; i < 11; i++) stein(p, 2 + i, 4 + p.rng() * 6, 1.8 + p.rng() * 2.9, 0.7, 0.5, [T.ROOF_R, T.ROCK_M, T.ROOF_RD]);
  sturz(p, -0.6, 0, 1.9, 2.5, { licht: T.GLOW, stufen: 2 });
  p.group();
  for (let i = 0; i < 7; i++) p.add(0, T.BARK_D, [[-1.4 + i * 0.62, 0.36 + i * 0.05], [0.1 + i * 0.62, 0.26 + i * 0.05], [0.2 + i * 0.62, 0.44 + i * 0.05], [-1.3 + i * 0.62, 0.54 + i * 0.05]]);
  line(p, 1, T.BARK_L, [[-1.2, 0.3], [3.4, 0.62]], 0.12); line(p, 1, T.BARK_L, [[-1.2, 0.54], [3.4, 0.86]], 0.12);
  lore(p, 1.9, 0.75, 1.15); zwerg(p, 0.4, 0.95, 2.2, 1, { arm: [0.36, -0.44], beuge: 0.35, rock: T.THATCH_D });
}

/** Schwere Bogenbrücke der Zwergenstraße, im Fluss ein Pfeiler mit Eisbrecher. */
function bruecke(p) {
  const deck = (x) => -2.7 - 0.9 * Math.cos((x / 9) * Math.PI * 0.5);
  p.group();
  p.add(0, T.SHADOW, [[-7, 0.6], [7.4, 0.6], [8.6, 1.6], [-5.6, 1.6]]);
  const ober = Array.from({ length: 13 }, (_, i) => { const x = -9 + i * 1.5; return [x, deck(x)]; });
  const bogen = (a, b, h) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [lerp(a, b, t), 1 - Math.sin(t * Math.PI) ** 0.7 * h]; });
  shape(p, 1, T.STONE, [...ober, [9, 0.8], [6, 1], ...bogen(5.2, 0.9, 2.9).slice(0), ...bogen(-0.9, -5.2, 2.9), [-6, 1], [-9, 0.8]], 0.2);
  for (const [a, b] of [[5.2, 0.9], [-0.9, -5.2]]) line(p, 3, T.STONE_L, bogen(a, b, 3.05), 0.34); // Keilsteine
  for (const x of [-4.8, -3.8, -2.4, -1.4, 1.4, 2.4, 3.8, 4.8]) line(p, 4, T.HATCH, [[x, 1 - Math.sin(((Math.abs(x) - 0.9) / 4.3) * Math.PI) ** 0.7 * 2.9], [x * 1.02, deck(x) + 0.9]], 0.1);
  p.add(3, T.HATCH, [...ober.map(([x, y]) => [x, y + 0.85]), ...ober.slice().reverse().map(([x, y]) => [x, y + 0.5])]);
  p.group(); shape(p, 0, T.STONE_L, [...ober.map(([x, y]) => [x, y - 0.75]), ...ober.slice().reverse()], 0.14);
  for (const x of [-9, -4.5, 0, 4.5, 9]) block(p, 3, x, deck(x) + 0.05, 0.9, x ? 1.5 : 1.9);
  shape(p, 6, T.STONE, [[-1.1, 1.3], [-0.9, -0.6], [0, -1.2], [0.9, -0.6], [1.1, 1.3]], 0.14); p.add(8, T.HATCH, [[0.1, 1.3], [0.1, -1.1], [0.9, -0.6], [1.1, 1.3]]); p.add(9, T.MOSS, rect(-1, 0.7, 1, 1.05), DURCH);
  pony(p, 3.3, deck(3.3) - 0.72, 1.7, -1, { last: true }); zwerg(p, 1, deck(1) - 0.74, 1.9, -1, { rock: T.ROOF_BD });
  pfad(p, [[-9, -2.6], [-11.6, -1.6], [-14, -1.7]], 1.2, 0.5); pfad(p, [[9, -2.6], [11.4, -1.8], [14, -2]], 1.2, 0.5);
}

/** Rast an der Straße nach Westen: Schutzhalle, Tränke, Meilenstein. */
function rast(p) {
  boden(p, 0, 0.6, 8, 2.4);
  pfad(p, [[-11, 2.4], [-5, 1.8], [2, 2.6], [11, 1.9]], 1.3, 0.9);
  p.group(); schatten(p, 0.6, 0, 4.8, 0.8);
  shape(p, 1, T.STONE, [[-4, 0], [-3.8, -2.6], [3.8, -2.6], [4, 0]], 0.18); p.add(3, T.INK, rect(-3, -2, 3, 0)); p.add(4, T.GLOW, oval(-1, -0.5, 1.4, 0.9, 12), GLUT);
  for (const x of [-3.1, -1, 1, 3.1]) block(p, 5, x, 0, 0.66, 2.3);
  shape(p, 8, T.ASH, [[-4.7, -2.4], [-3.4, -4.4], [3.6, -4.4], [4.7, -2.4]], 0.18); p.add(10, T.HATCH, [[1, -2.4], [1, -4.4], [3.6, -4.4], [4.7, -2.4]]); for (const y of [-3.05, -3.7]) line(p, 10, T.HATCH, [[-4.2 + (-2.4 - y) * 0.6, y], [4.2 - (-2.4 - y) * 0.6, y]], 0.1);
  for (let i = 0; i < 5; i++) p.add(11, T.MOSS, blob(-3 + p.rng() * 5.4, -3.2 - p.rng() * 0.8, 0.6, 0.2, 7, p.rng, 0.3), DURCH);
  p.group(); block(p, 0, 6.2, 1.3, 2.4, 0.7); p.add(4, T.WATER, rect(5.2, 0.62, 7.2, 0.82));
  pony(p, 7.4, 1.7, 1.9, -1, { last: true, fell: T.BARK_L }); zwerg(p, -5.4, 1.4, 2.3, 1, { sitzt: true, rock: T.THATCH_D });
  p.group(); stein(p, 0, -8.2, 1.5, 1.1, 2.3, [T.STONE_L, T.STONE, T.ROCK_D]); for (const y of [0.2, -0.2]) line(p, 4, T.HATCH, [[-8.4, y], [-8, y]], 0.1);
}

/** Musterplatz: gepflasterter Hof, drei Reihen mit Hacken, Schilde an der Wand. */
function musterplatz(p) {
  boden(p, 0, -0.4, 12, 4.6, T.STONE);
  p.group();
  for (let i = 0; i < 16; i++) { const x = (p.rng() - 0.5) * 19, y = -2.4 + p.rng() * 4.4; p.add(0, T.HATCH, rect(x, y, x + 1.1, y + 0.07)); }
  p.group(); shape(p, 0, T.STONE, [[-10, -3.2], [-9.8, -5], [9.8, -5], [10, -3.2]], 0.16); p.add(2, T.STONE_L, rect(-9.8, -5.05, 9.8, -4.75));
  for (let i = 0; i < 9; i++) { const x = -8 + i * 2; shape(p, 3, i % 3 ? T.ROOF_RD : T.ROOF_BD, oval(x, -4, 0.52, 0.52, 11), 0.09); p.add(5, T.ASH, oval(x, -4, 0.16, 0.16, 7)); }
  const reihe = [[-1.9, 5, 2.15], [0.2, 5, 2.3], [2.4, 4, 2.45]];
  reihe.forEach(([y, n, h], r) => { for (let i = 0; i < n; i++) zwerg(p, -6.2 + i * 2.75 + r * 0.6 + (p.rng() - 0.5) * 0.5, y + (p.rng() - 0.5) * 0.3, h * (0.95 + p.rng() * 0.1), 1, { geraet: "hacke", rock: [T.ASH, T.ROCK_D, T.ROOF_RD][(i + r) % 3], haar: [T.BARK, T.THATCH_D, T.STONE_L][(i * 2 + r) % 3], arm: [0.3, -0.46 - (i % 2) * 0.12] }); });
  zwerg(p, 9.2, 0.8, 2.6, -1, { rock: T.ROOF_BD, haar: T.STONE_L, arm: [0.4, -0.72], kappe: T.GOLD_D });
}

/** Grórs erste Halle: altes, kleines Tor, halb verschüttet, die Stufen ausgetreten. */
function grorsHalle(p) {
  wand(p, -1, 0.6, 11, 10.4, -0.2);
  sturz(p, 0, 0, 2.6, 3.7, { stufen: 4, stein: T.ROCK_M });
  p.group(); // Wächterstelen, eine gebrochen
  shape(p, 0, T.STONE, [[-4.7, 0.5], [-4.5, -4.2], [-3.9, -4.9], [-3.3, -4.2], [-3.1, 0.5]], 0.15); p.add(2, T.HATCH, [[-3.8, 0.5], [-3.8, -4.8], [-3.3, -4.2], [-3.1, 0.5]]); line(p, 3, T.HATCH, [[-4.3, -3], [-3.9, -3.6], [-3.5, -3]], 0.12); line(p, 3, T.HATCH, [[-4.2, -2], [-3.9, -2.5], [-3.6, -2]], 0.1);
  shape(p, 0, T.STONE, [[3.1, 0.5], [3.2, -1.8], [3.7, -2.4], [4.1, -1.9], [4.6, -2.1], [4.7, 0.5]], 0.15);
  p.group(); shape(p, 0, T.STONE, [[5.2, 1.3], [5.6, 0.5], [8, 0.8], [8.2, 1.6], [7.6, 1.9]], 0.13); p.add(2, T.MOSS, [[5.5, 0.6], [7.2, 0.72], [7, 1], [5.6, 0.95]], DURCH);
  stufen(p, 0, 0.1, 3.8, 4, 0.36);
  for (const [x, y, w] of [[1.7, 0.9, 1.3], [2.5, 1.6, 1.5], [-2.3, 1.2, 0.9], [-6.2, 1.2, 1.7]]) stein(p, 14, x, y, w, w * 0.7);
  p.group(); for (const [x, y] of [[-1.7, -4.7], [0.9, -5.3], [2.4, -0.4], [-4.3, -0.1]]) p.add(0, T.MOSS, blob(x, y, 0.8, 0.28, 9, p.rng, 0.3), DURCH);
  kiefer(p, 7.6, 1, 6.6, { wind: 0.14 });
}

/** Wachturm am Ostrand: unten Fels, oben offene Plattform mit Feuerkorb. */
function wachturm(p) {
  wand(p, 0.4, 0.8, 7.6, 4.6, -0.1);
  p.group(); p.add(0, T.SHADOW, [[1, -1.6], [2.6, -1.6], [8.6, 0.8], [6.4, 1]]);
  shape(p, 1, T.STONE, [[-2.5, -1.4], [-1.9, -11], [1.9, -11], [2.5, -1.4]], 0.18); p.add(3, T.STONE_L, [[-2.4, -1.4], [-1.8, -11], [-0.9, -11], [-1.2, -1.4]]); p.add(3, T.HATCH, [[1, -1.4], [0.8, -11], [1.9, -11], [2.5, -1.4]]);
  for (let i = 0; i < 12; i++) { const x = -1.8 + p.rng() * 3, y = -2 - i * 0.72; p.add(4, T.HATCH, rect(x, y, x + 0.7, y + 0.09)); }
  for (const y of [-4.6, -7.6]) p.add(5, T.INK, rect(-0.35, y - 1, 0.05, y));
  block(p, 6, 0, -10.7, 5, 0.8); block(p, 9, 0, -11.4, 4.4, 0.5); for (const x of [-1.9, -0.65, 0.65, 1.9]) block(p, 12, x, -11.8, 0.66, 0.95);
  p.group(); line(p, 0, T.TOWER_D, [[0, -11.8], [0, -13.6]], 0.2); shape(p, 1, T.TOWER_M, [[-0.8, -14.3], [0.8, -14.3], [0.5, -13.4], [-0.5, -13.4]], 0.1); for (const a of [-0.5, 0, 0.45]) line(p, 3, T.BARK, [[a - 0.2, -14.2], [a + 0.2, -14.9]], 0.18);
  zwerg(p, 1.3, -11.7, 2, 1, { rock: T.ROOF_BD, arm: [0.24, -0.8] });
  for (let i = 0; i < 6; i++) shape(p, 6, i % 2 ? T.STONE : T.STONE_L, rect(-3.4 - i * 0.16, -1.4 + i * 0.36, -1.9 - i * 0.16, -1.02 + i * 0.36), 0.07);
}

const NAH = "Der Hobbit, Kapitel 15 bis 17", ANHANG = "Der Herr der Ringe, Anhang A III", VOELKER = "The Peoples of Middle-earth, Of Dwarves and Men";
const id = (n) => `gebirge-eisenberge-${n}`;

export const ANLAGEN = [
  { id: id("grosses-tor"), x: 4637, y: 905, stage: 1, scale: 0.88, up: 18.5, down: 9, half: 16.5, clear: true,
    name_de: "Dáins Tor", name_en: "Dáin's Gate", text_de: "Hinter dieser Stirnwand liegen die Hallen Dáins, des Herrn der Eisenberge. Dass seine Zwerge hier lebten, erzählt Tolkien. Wie ihr Tor aussah, ist unser Entwurf.",
    text_en: "Behind this carved front lie the halls of Dáin, Lord of the Iron Hills. That his folk lived here is Tolkien's; the look of their gate is our own design.", canon: "buch", source: `${ANHANG}; ${NAH}`, draw: grossesTor },
  { id: id("carnen-quelle"), x: 4530, y: 862, stage: 2, scale: 0.72, up: 12, down: 5.8, half: 9.5, clear: true, on: "any",
    name_de: "Quelle des Carnen", name_en: "Source of the Carnen", text_de: "Hier beginnt der Carnen, das Rotwasser. Tolkiens Karte lässt ihn in den Eisenbergen entspringen. Die roten Sinterstufen deuten seinen Namen: Eisen färbt den Stein.",
    text_en: "Here the Carnen, the Redwater, begins. Tolkien's map gives it its rise in the Iron Hills. The red terraces read its name: iron stains the stone.", canon: "buch", source: "Karte zum Herrn der Ringe; Der Herr der Ringe, Anhang A III", draw: carnenQuelle },
  { id: id("rostfall"), x: 4540, y: 921, stage: 3, scale: 0.6, up: 13, down: 2.5, half: 9, clear: true,
    name_de: "Rostfall", name_en: "Rust Fall", text_de: "Ein Seitenbach stürzt über rote Bänke zum Carnen hinab. Wo das Wasser den Fels netzt, blüht das Eisen aus.",
    text_en: "A side stream drops over red ledges towards the Carnen. Where water wets the rock, the iron blooms.", canon: "frei", source: "Frei ergänzt: Seitenbach des Carnen, passend zum Namen Rotwasser", draw: rostfall },
  { id: id("tagebau"), x: 4684, y: 913, stage: 2, scale: 0.68, up: 13, down: 2.5, half: 17, clear: true,
    name_de: "Die Rote Grube", name_en: "The Red Pit", text_de: "Aus den Eisenbergen kam einst das meiste Erz der Langbärte. Sohle um Sohle ist der Hang abgetragen, unten steht rotes Wasser. Die Grube selbst ist unser Entwurf.",
    text_en: "The Iron Hills once gave the Longbeards most of their ore. Bench by bench the slope is cut away, with red water at the bottom. The pit itself is our design.", canon: "buch", source: VOELKER, draw: tagebau },
  { id: id("huette"), x: 4722, y: 925, stage: 2, scale: 0.62, up: 20, down: 3, half: 16, clear: true,
    name_de: "Schmelzöfen", name_en: "Smelting Furnaces", text_de: "Drei Öfen geben Tag und Nacht Rauch. Von hier kommt der Stahl für die Kettenhemden, in denen Dáins Volk zum Einsamen Berg zog.",
    text_en: "Three furnaces smoke by day and night. From here comes the steel for the mail in which Dáin's people marched to the Lonely Mountain.", canon: "buch", source: "Der Hobbit, Kapitel 17 (Rüstung); Öfen frei gestaltet", draw: huette },
  { id: id("stollen"), x: 4646, y: 868, stage: 3, scale: 0.6, up: 9, down: 5.2, half: 11.5, clear: true,
    name_de: "Nordstollen", name_en: "North Adit", text_de: "Ein Stollenmund unter gestuftem Sturz. Was taub ist, kippen die Hauer auf die Halde, das Erz geht über den Berg nach Süden.",
    text_en: "An adit beneath a stepped lintel. Barren rock goes on the tip, the ore goes south over the hills.", canon: "buch", source: `${VOELKER} (Eisenerz der Berge)`, draw: stollen },
  { id: id("bruecke"), x: 4557, y: 908, stage: 2, scale: 0.6, up: 6.5, down: 2, half: 14.5, clear: true, on: "any",
    name_de: "Brücke der Zwergenstraße", name_en: "Bridge of the Dwarf-road", text_de: "Über den jungen Carnen führt die Straße der Zwerge, auf der einst Erz und Waren bis nach Khazad-dûm gingen. Der Stein trägt noch, was damals gebaut wurde.",
    text_en: "The Dwarf-road crosses the young Carnen here. Ore and goods once travelled it as far as Khazad-dûm, and the old stone still bears the load.", canon: "buch", source: `${VOELKER} (Straßen der Zwerge)`, draw: bruecke },
  { id: id("rast"), x: 4461, y: 893, stage: 3, scale: 0.58, up: 5, down: 3, half: 11.5, clear: true,
    name_de: "Rast nach Westen", name_en: "Westward Rest", text_de: "Letzte Schutzhalle vor dem freien Land. Von hier sind es wenige Tagesmärsche zum Erebor, wohin Dáin Thorin zu Hilfe eilte.",
    text_en: "The last shelter before the open land. It is a few days' march from here to Erebor, where Dáin hurried to Thorin's aid.", canon: "buch", source: `${NAH} (Marsch); Halle frei gestaltet`, draw: rast },
  { id: id("musterplatz"), x: 4600, y: 899, stage: 3, scale: 0.6, up: 5.8, down: 4.4, half: 14, clear: true,
    name_de: "Musterplatz", name_en: "Mustering Yard", text_de: "Dáins Krieger üben mit der zweihändigen Hacke, ihrer eigenen Waffe. Fünfhundert folgten ihm zum Einsamen Berg.",
    text_en: "Dáin's warriors drill with the two-handed mattock, the weapon they made their own. Five hundred followed him to the Lonely Mountain.", canon: "buch", source: "Der Hobbit, Kapitel 16 und 17", draw: musterplatz },
  { id: id("grors-halle"), x: 4506, y: 889, stage: 2, scale: 0.62, up: 11.5, down: 2.6, half: 11.5, clear: true,
    name_de: "Grórs alte Halle", name_en: "Grór's Old Hall", text_de: "Als ein Kaltdrache Dáin I. erschlagen hatte, verließ das Volk die Grauen Berge. Sein Sohn Grór zog mit vielen hierher. Das alte Tor steht noch, benutzt wird es kaum.",
    text_en: "After a cold-drake slew Dáin I, his people left the Grey Mountains. His son Grór came here with a great following. The old gate still stands, little used.", canon: "buch", source: ANHANG, draw: grorsHalle },
  { id: id("ostwacht"), x: 4886, y: 897, stage: 2, scale: 0.68, up: 15.5, down: 1.4, half: 8.6, clear: true,
    name_de: "Ostwacht", name_en: "East Watch", text_de: "Der Turm blickt über die Steppe nach Rhûn. Von dort zieht im Ringkrieg ein Heer der Ostlinge über den Carnen gegen Thal. Der Feuerkorb ist geschichtet.",
    text_en: "The tower looks across the steppe towards Rhûn. In the War of the Ring an army of Easterlings comes from there over the Carnen against Dale. The fire basket is laid.", canon: "buch", source: `${ANHANG} (Ostlinge am Carnen); Turm frei gestaltet`, draw: wachturm },
];
