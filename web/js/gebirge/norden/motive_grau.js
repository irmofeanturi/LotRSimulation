/** Graue Berge (Ered Mithrin): verlassene Hallen der Zwerge, Eis im Norden, Drachenöde im Osten. */

import { BRAND, GRAU, HAZE, SOFT, T, THIN, any, blob, bruch, brocken, chaikin, fleck, mund, schnee, strich, wand } from "./motive_stift.js";

/** Drachenbau: breiter, flacher Spalt im Hang. Davor ist der Fels zu schwarzem Glas zerlaufen, daneben Knochen und Münzen. */
function drachenbau(p) {
  fleck(p, 0, T.MORD_M, 0, -2, 17, 8, HAZE);
  fleck(p, 1, T.MORD_D, 1, -2.4, 11, 5.4);
  // Schürze aus erstarrter Schmelze, hangab in flache Lappen ausgelaufen
  const rand = chaikin([[-9, -0.5], [-9.6, 2.2], [-7.4, 4.4], [-5.2, 3.6], [-3, 6.6], [-0.4, 7.4], [1, 5], [3.4, 5.6], [5.6, 8.2], [8, 7], [8.4, 3.8], [10.4, 2.2], [9.6, -0.6]], 2, false);
  p.add(2, T.MORD_M, rand, SOFT);
  p.add(3, T.TOWER_D, rand.map(([x, y]) => [x * 0.84 + 0.2, y * 0.8 - 0.2]), HAZE);
  for (const l of [[[-6.6, 1], [-6.4, 2.6], [-5.4, 3]], [[-2.4, 1.6], [-2, 4], [-1, 5.4]], [[2.6, 1.4], [4.4, 3.6], [5.8, 5.8]], [[7, 1], [7.6, 2.4]]]) strich(p, 4, T.STONE, chaikin(l, 2, false), 0.3, 0.05, THIN);
  p.group(); // der Spalt, oben überhängender Fels
  const lip = bruch(p, [[-9, 0.2], [-7, -3], [-3.4, -4.6], [1.6, -5.4], [5.4, -4], [8.6, -1.6], [10, 0.4]], 0.35);
  p.add(0, T.TOWER_D, [...lip, [6, 1], [1, 0.5], [-4, 1]]);
  fleck(p, 1, T.LAVA, 2.4, -1.2, 2.6, 0.9, HAZE);
  strich(p, 2, T.STONE, lip.slice(1, Math.ceil(lip.length * 0.62)).map(([a, c]) => [a - 0.1, c - 0.35]), 0.3, 0.7, THIN);
  for (const [x, y] of [[-5.6, -4.2], [-1.4, -5.6], [3.6, -5.3], [7.2, -3.2]]) strich(p, 2, T.INK, bruch(p, [[x, y], [x + any(p, -1, 0.6), y - any(p, 1.6, 3)]], 0.2), 0.26, 0.05, THIN);
  brocken(p, -10.5, 1.2, 4, 1.6, 9, BRAND, 0.8);
  brocken(p, 11.6, 1.2, 3.4, 1.4, 8, BRAND, 0.75);
  p.group(); // Rippen eines Zugtiers
  for (let i = 0; i < 6; i++) strich(p, 0, T.WHITE_D, [[-11.6 + i * 0.7, 5.2 + i * 0.1], [-11.9 + i * 0.7, 4.3], [-11.4 + i * 0.7, 3.6 + Math.abs(i - 2) * 0.16]], 0.18, 0.07);
  strich(p, 0, T.WHITE_D, [[-12.2, 5.1], [-7.4, 5.7]], 0.22, 0.1);
  for (let i = 0; i < 9; i++) p.add(1, i % 3 ? T.GOLD_D : T.GOLD, blob(any(p, 8.4, 12), any(p, 3.4, 5), 0.24, 0.15, 7, p.rng, 0.1));
}

/** Adler, im Segelflug von der Seite unten gesehen. s: halbe Spannweite. */
function adler(p, l, x, y, s, k = 1) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * s]);
  p.add(l, T.BARK_D, at([[-0.02, -0.06], [-0.3, -0.24], [-0.62, -0.3], [-1, -0.16], [-0.94, -0.1], [-1.02, -0.04], [-0.9, -0.03], [-0.92, 0.05], [-0.6, -0.04], [-0.24, 0.08], [-0.1, 0.1], [-0.16, 0.36], [0.02, 0.4], [0.14, 0.34], [0.08, 0.08], [0.28, 0], [0.6, -0.16], [0.88, -0.14], [0.86, -0.2], [0.98, -0.24], [0.9, -0.3], [0.96, -0.38], [0.6, -0.4], [0.3, -0.28], [0.1, -0.12], [0.1, -0.22], [0.02, -0.26]]));
  p.add(l + 1, T.BARK, at([[-0.06, 0], [-0.32, -0.17], [-0.6, -0.22], [-0.56, -0.1], [-0.24, 0.02], [-0.08, 0.06]]));
  p.add(l + 1, T.BARK, at([[0.06, 0.02], [0.28, -0.06], [0.58, -0.24], [0.56, -0.32], [0.3, -0.21], [0.1, -0.06]]));
  p.add(l + 2, T.GOLD_D, at([[0.02, -0.24], [0.1, -0.2], [0.09, -0.1], [0, -0.1]]));
}
/** Horst auf einer Felsnadel, ein Adler sitzt, einer kreist. */
function adlerhorst(p) {
  wand(p, [[-7, -1], [-5.4, -6], [-3.6, -8], [-2.8, -14], [-1.4, -16], [1.6, -16.2], [2.8, -12], [4, -9], [5.4, -5], [7.6, -1]], 0.4, GRAU);
  for (let i = 0; i < 26; i++) { const a = any(p, -2.9, 2.6); strich(p, i % 3, i % 2 ? T.BARK : T.BARK_D, [[a, -16.2 + any(p, -0.7, 0.5)], [a + any(p, 1, 2.2), -16.4 + any(p, -0.8, 0.6)]], 0.22, 0.1); }
  p.group(); // sitzender Vogel: aufrecht, Schwingen angelegt
  p.add(0, T.BARK_D, [[-0.9, -16.4], [-1, -18.6], [-0.5, -20], [0.1, -20.7], [0.7, -20.4], [1.1, -19.9], [0.7, -19.6], [0.8, -18.2], [0.4, -16.8], [0, -15.4], [-0.5, -14.8]]);
  p.add(1, T.BARK, [[-0.8, -18.4], [-0.3, -19.4], [0, -18.2], [-0.2, -16.4], [-0.6, -16]]);
  p.add(2, T.GOLD_D, [[0, -20.5], [0.6, -20.3], [0.5, -19.7], [-0.1, -19.5]]);
  schnee(p, 3, [[-4.8, -6.8], [-3.6, -8.1], [-3, -10]], 0.6, 0.2);
  p.group(); adler(p, 0, 7, -19.5, 5, 1);
  brocken(p, 0, 0.8, 6, 0.9, 10, GRAU, 0.7);
}

/** Halle des Grauen Volkes: Pfeilerfront im Fels, ein Flügel eingestürzt, davor die Straße der Karren. */
function zwergenhalle(p) {
  wand(p, [[-18, -1], [-15, -7], [-10, -10], [-7, -15], [-1, -16.5], [4, -14.5], [8, -15.5], [12, -9], [15, -6], [18, -1]], 1, GRAU);
  fleck(p, 0, T.ROCK_D, 0, -5, 11, 7);
  p.add(1, T.STONE, [[-9, 0], [-9, -8.6], [-7.4, -8.6], [-7.4, -10], [-4, -10], [-4, -11.2], [3.4, -11.2], [3.4, -10], [6, -10], [5.4, -7.4], [6.4, -4], [5.6, 0]]);
  p.add(2, T.STONE_L, [[-9, -8.6], [-7.4, -8.6], [-7.4, -10], [-4, -10], [-4, -11.2], [3.4, -11.2], [3.4, -10.6], [-3.4, -10.6], [-3.4, -9.3], [-6.8, -9.3], [-6.8, -8], [-9, -8]]);
  for (const x of [-7.8, -4.4, -1, 2.4]) { // schwere Pfeiler, dahinter Dunkel
    if (x < 2) p.add(3, T.TOWER_D, [[x + 0.9, 0], [x + 0.9, -5.6], [x + 1.6, -7.2], [x + 2.4, -7.2], [x + 2.9, -5.6], [x + 2.9, 0]]);
    p.add(4, T.STONE_L, [[x - 0.8, 0], [x - 0.8, -0.8], [x - 0.5, -1], [x - 0.5, -6.8], [x - 0.9, -7.6], [x + 0.9, -7.6], [x + 0.5, -6.8], [x + 0.5, -1], [x + 0.8, -0.8], [x + 0.8, 0]]);
    p.add(5, T.ROCK_D, [[x + 0.1, 0], [x + 0.1, -7.2], [x + 0.9, -7.6], [x + 0.5, -6.8], [x + 0.5, -1], [x + 0.8, 0]], THIN);
  }
  strich(p, 5, T.ROCK_D, Array.from({ length: 14 }, (_, i) => [-6.6 + i * 0.8, i % 2 ? -8.4 : -9.1]), 0.2, 0.2, THIN); // Zackenband
  p.group();
  p.add(0, T.STONE, bruch(p, [[2.6, 1], [4, -3], [6, -5.6], [9, -4], [12, 0.8]], 0.5), SOFT);
  brocken(p, 7, -0.6, 5, 3, 22, GRAU, 1);
  p.add(0, T.STONE_L, [[-2.6, 1.2], [3.4, 0.6], [3.7, 1.7], [-2.2, 2.4]]); p.add(1, T.ROCK_D, [[-2.2, 2.4], [3.7, 1.7], [3.7, 2.2], [-2.2, 2.9]]); // gestürzter Pfeiler
  schnee(p, 2, [[-8.6, -8.9], [-7.2, -9]], 0.5, 0.5); schnee(p, 2, [[-3.8, -11.5], [1.8, -11.6]], 0.6, 0.4);
}

/** Zurückgelassener Karren auf dem Weg nach Osten, halb verweht. */
function karren(p) {
  fleck(p, 0, T.ASH, 0, 0, 9, 2.6, HAZE);
  p.add(1, T.SHADOW, [[-4, 0.4], [5, 0.5], [4.4, 1.2], [-3, 1.2]]);
  strich(p, 1, T.BARK_D, [[3.6, -1.4], [7.6, 0.5]], 0.36, 0.26);
  p.add(2, T.BARK, [[-4.4, -1.2], [-4.8, -3.6], [3.4, -2.6], [3.8, -0.6]]);
  p.add(3, T.BARK_L, [[-4.8, -3.6], [3.4, -2.6], [3.5, -2.1], [-4.7, -3.1]]);
  for (const x of [-3, -1.2, 0.8, 2.4]) strich(p, 3, T.BARK_D, [[x, -3.2 + (x + 4) * 0.12], [x + 0.2, -1 + (x + 4) * 0.08]], 0.16);
  const rad = (x, y, r, lie) => { for (let i = 0; i < 7; i++) strich(p, 5, T.BARK, [[x, y], [x + Math.cos(i * 0.9) * r, y + Math.sin(i * 0.9) * r * lie]], 0.18); strich(p, 5, T.BARK_D, Array.from({ length: 15 }, (_, i) => [x + Math.cos(i * 0.4488) * r, y + Math.sin(i * 0.4488) * r * lie]), 0.34); };
  rad(-2.6, -0.9, 1.7, 1); rad(5.4, 1.4, 1.6, 0.35);
  p.add(6, T.STONE, [[-3.6, -3.6], [-3.2, -4.9], [-1.4, -4.8], [-1.2, -3.3]]); p.add(7, T.ROCK_D, [[-2, -4.85], [-1.4, -4.8], [-1.2, -3.3], [-2, -3.4]]); // Truhe
  fleck(p, 8, T.SNOW, -0.2, 0.7, 4.8, 0.7); fleck(p, 8, T.SNOW, 1, -2.9, 1.5, 0.3);
}

/** Quelle unter dem Kamm: Schmelzwasser fällt in zwei Stufen über Felsbänder. */
function quellfall(p) {
  wand(p, [[-7, -1], [-6, -6], [-3.4, -10], [-1.4, -13.4], [1.8, -13.6], [4.4, -9.4], [6.2, -5], [7, -1]], 0.6, GRAU);
  p.group();
  const lauf = [[0.4, -13], [0.2, -8.4], [1.1, -7.6], [0.7, -3], [-0.4, -1.8], [-1, 1.6]];
  brocken(p, -2.8, 0.4, 1.4, 1, 6, GRAU, 0.9); brocken(p, 2.6, 0.2, 1.8, 1, 7, GRAU, 0.9);
  strich(p, 0, T.WATER, lauf, 1.1, 2, THIN);
  strich(p, 1, T.WATER_L, lauf, 0.8, 1.4);
  for (const d of [-0.25, 0.05, 0.3]) strich(p, 2, T.FOAM, lauf.slice(0, 4).map(([x, y]) => [x + d + any(p, -0.08, 0.08), y]), 0.18, 0.12);
  for (const [x, y] of [[0.8, -7.8], [0.1, -1.9], [-0.6, 0.2]]) for (let i = 0; i < 4; i++) p.add(3, T.FOAM, blob(x + any(p, -1, 1), y + any(p, -0.3, 0.3), any(p, 0.25, 0.55), 0.24, 8, p.rng, 0.12), THIN);
}

/** Bergsee im Kar, halb zugefroren. */
function karsee(p) {
  fleck(p, 0, T.ROCK_D, 0.4, 0, 9.4, 5, HAZE);
  const ufer = chaikin(blob(0, 0, 7, 3, 15, p.rng, 0.14), 2);
  p.add(1, T.STONE, ufer.map(([x, y]) => [x * 1.07, y * 1.1 + 0.1]), THIN);
  p.add(2, T.WATER, ufer);
  p.add(3, T.WATER_L, ufer.map(([x, y]) => [x * 0.6 + 1.2, y * 0.5 + 0.7]), SOFT);
  p.add(4, T.SNOW_S, bruch(p, [[-6.6, -0.6], [-4, -2.3], [0.6, -2.7], [3.6, -2], [1, -1], [-2, -0.2], [-4.6, 0.7]], 0.3), THIN);
  strich(p, 5, T.FOAM, bruch(p, [[-4, -1.6], [-1.6, -1.2], [0.4, -2.2]], 0.2), 0.14, 0.05); strich(p, 5, T.FOAM, [[1.6, 0.9], [3.6, 0.8]], 0.14, 0.04);
  brocken(p, -6.6, 1.2, 2, 1, 7, GRAU, 0.7); brocken(p, 6, -1.4, 2, 1, 6, GRAU, 0.6);
}

/** Gletscherzunge: oben breites Firnfeld, unten schmal, mit Spalten, Mittelmoräne und Gletschertor. */
export function gletscher(p) {
  const l = bruch(p, chaikin([[-7.4, -15], [-5, -11.6], [-2.6, -8.4], [-3.6, -4.4], [-3.8, 0.4], [-2.2, 2.8]], 2, false), 0.25);
  const r = bruch(p, chaikin([[0.6, 3], [2, 1], [1.4, -3.4], [2.6, -7.4], [4.6, -11], [7, -14.4]], 2, false), 0.25);
  p.add(0, T.SNOW_S, [...l, ...r, [1, -13.6]], EIS);
  p.add(1, T.SNOW, [...l.map(([x, y]) => [x * 0.86, y]), ...r.map(([x, y]) => [x * 0.45, y - 0.4]), [0, -13.4]], HAZE);
  strich(p, 2, T.STONE, bruch(p, [[1.6, -11], [0.6, -7], [0, -3], [-0.4, 1.4]], 0.3), 0.14, 0.5, THIN);
  for (let i = 0; i < 15; i++) {
    const y = -11.4 + i * 0.88 + any(p, -0.3, 0.3), mid = -0.9 + any(p, -1.6, 1.6), w = any(p, 0.5, 1.5);
    strich(p, 3, i % 3 ? T.WATER_L : T.WATER, [[mid - w, y - 0.2], [mid, y + 0.35], [mid + w, y + any(p, -0.2, 0.2)]], 0.24, 0.05, THIN);
  }
  p.add(4, T.WATER, [[-1.5, 3], [-1.1, 2.2], [-0.1, 2.1], [0.4, 2.9], [-0.5, 3.4]]); // Gletschertor
  brocken(p, -4.4, 1.6, 1.4, 1.8, 9, GRAU, 0.5); brocken(p, 2.4, 1.8, 1.4, 1.6, 9, GRAU, 0.5); brocken(p, -0.8, 4, 2.4, 0.5, 6, GRAU, 0.45);
}
const EIS = SOFT;

/** Verbrannter Hain: verkohlte Stämme, alle vom selben Feuerstoß geneigt. */
function brandhain(p) {
  fleck(p, 0, T.MORD_D, 0, 0, 12, 3.6); fleck(p, 0, T.ASH, 3, 0.8, 8, 2, HAZE);
  for (let i = 0; i < 11; i++) {
    p.group();
    const x = -9.5 + i * 1.9 + any(p, -0.6, 0.6), y = any(p, -1.8, 1.8), h = any(p, 2.4, 6.4), k = any(p, 0.18, 0.42) * h;
    strich(p, 0, T.MORD_D, [[x, y], [x + k * 0.3, y - h * 0.5], [x + k, y - h]], 0.62, 0.14);
    strich(p, 1, T.ASH, [[x - 0.14, y], [x + k * 0.3 - 0.14, y - h * 0.5]], 0.16, 0.06);
    for (let j = 0; j < 3; j++) { const t = any(p, 0.4, 0.9); strich(p, 0, T.MORD_D, [[x + k * t * t, y - h * t], [x + k * t * t + any(p, 0.6, 1.7), y - h * t - any(p, 0.1, 0.8)]], 0.2, 0.05); }
  }
  p.group(); strich(p, 0, T.MORD_D, [[-6, 2.6], [1.4, 3.1]], 0.6, 0.25); brocken(p, 6, 2, 4, 1, 7, BRAND, 0.6);
}

/** Schmelze in einer Schatzkammer: Goldader aus geflossenem Schatz, leere Ringfassung, zerdrückte Becher. */
function schmelzhort(p) {
  mund(p, -1, -0.6, 6.4, 6.4, BRAND);
  p.add(0, T.GOLD_D, chaikin([[-4.4, -0.8], [-1, -1.5], [2.8, -1], [3.6, 0.8], [6.2, 2], [3.4, 2.7], [0.8, 1.6], [-2.4, 1.3]], 2));
  p.add(1, T.GOLD, chaikin([[-3, -0.7], [-0.6, -1.2], [1.8, -0.7], [2.6, 0.8], [1, 0.9], [-1.4, 0.4]], 2), THIN);
  strich(p, 2, T.THATCH, [[-2, -0.7], [0.2, -0.8], [1.4, 0.1]], 0.2, 0.06);
  p.add(3, T.STONE_L, [[-3.6, 1.6], [-3.9, 0.2], [-2.4, 0], [-2.3, 1.2], [-2.8, 1.6]]); p.add(4, T.ROCK_D, [[-3.9, 0.2], [-2.4, 0], [-2.6, 0.4], [-3.6, 0.5]]);
  brocken(p, 5, -0.6, 2, 1, 7, BRAND, 0.7); brocken(p, -6.4, 0.6, 2, 0.8, 6, BRAND, 0.7);
}

/** Abgestreifte Drachenhaut, wie ein zerrissenes Segel zwischen den Felsen. */
function drachenhaut(p) {
  brocken(p, -7, -0.4, 2, 1, 6, BRAND, 1);
  const rueck = chaikin([[-8, -0.6], [-5, -2.8], [-1.4, -1.9], [2.4, -3.2], [5.8, -1.6], [9.6, 0.4]], 2, false), n = rueck.length - 1;
  p.add(0, T.SHADOW, [...rueck.map(([x, y]) => [x + 0.8, y + 1.6]), [6, 2.4], [-5, 2.3]]);
  p.add(1, T.WHITE_D, [...rueck, ...bruch(p, [[9.6, 0.6], [6, 1.6], [2, 1], [-2, 2], [-5.4, 1.2], [-8, 0]], 0.4)], THIN);
  for (let i = 2; i < n; i += 2) { const [x, y] = rueck[i]; strich(p, 2, T.STONE, [[x, y], [x + 0.3, y + 1.3], [x - 0.1, y + 2.5]], 0.2, 0.06); p.add(3, T.BARK_L, [[x - 0.3, y], [x + 0.05, y - 0.7], [x + 0.4, y + 0.05]]); }
  strich(p, 3, T.INK, rueck, 0.14, 0.1, THIN);
  brocken(p, 6.6, 1.4, 3, 0.7, 8, BRAND, 0.7);
}

export const GRAUE_FUNDE = [
  {
    id: "gebirge-norden-drachenbau", x: 4306, y: 762, stage: 1, scale: 0.55, up: 11, down: 11, half: 19, clear: true,
    name_de: "Drachenbau über der Dürren Heide", name_en: "Dragon's den above the Withered Heath",
    text_de: "Der Rand der Höhle ist geschmolzen und wieder erstarrt. Aus der Dürren Heide kamen die Drachen, die Durins Volk aus den Grauen Bergen vertrieben.",
    text_en: "The rim of the cave has melted and set again. From the Withered Heath came the dragons that drove Durin's folk out of the Grey Mountains.",
    canon: "buch", source: "Der Hobbit, Kapitel 1 und Karte; Der Herr der Ringe, Anhang A III (ergänzt: dieser Bau)", draw: drachenbau,
  },
  {
    id: "gebirge-norden-adlerhorst", x: 4086, y: 708, stage: 2, scale: 0.5, up: 24, down: 2, half: 12.5, clear: true,
    name_de: "Adlerhorst im hohen Fels", name_en: "Eyrie on the high crag",
    text_de: "Auf einer Nadel über dem Schnee horsten Adler des Nordens. Sie meiden die Dörfer der Menschen und sind den Orks feind.",
    text_en: "On a needle above the snow nest eagles of the North. They keep clear of the villages of Men and are foes to the Orcs.",
    canon: "buch", source: "Der Hobbit, Kapitel 6 (belegt: Adler der nördlichen Berge; ergänzt: Horst in den Grauen Bergen)", draw: adlerhorst,
  },
  {
    id: "gebirge-norden-zwergenhalle", x: 4126, y: 757, stage: 1, scale: 0.55, up: 19, down: 5, half: 19, clear: true,
    name_de: "Halle des Grauen Volkes", name_en: "Hall of the Grey folk",
    text_de: "Nach Thorin I. sammelte sich ein großer Teil von Durins Volk in den Grauen Bergen. Als die Drachen kamen, blieben die Hallen leer zurück.",
    text_en: "After Thorin I much of Durin's folk gathered in the Grey Mountains. When the dragons came the halls were left empty.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A III (ergänzt: Lage und Gestalt der Halle)", draw: zwergenhalle,
  },
  {
    id: "gebirge-norden-karren", x: 4212, y: 748, stage: 4, scale: 0.42, up: 5.6, down: 3, half: 10.8, clear: true,
    name_de: "Zurückgelassener Karren", name_en: "Abandoned cart",
    text_de: "Ein Rad brach auf dem Weg fort von den Drachen. Grór führte viele in die Eisenberge, Thrór kehrte mit den anderen zum Erebor zurück.",
    text_en: "A wheel broke on the road away from the dragons. Grór led many to the Iron Hills, Thrór returned with the rest to Erebor.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A III (belegt: der Auszug; ergänzt: der Karren)", draw: karren,
  },
  {
    id: "gebirge-norden-quellfall", x: 3890, y: 758, stage: 2, scale: 0.5, up: 14.5, down: 2.5, half: 7, clear: true, on: "any",
    name_de: "Quelle des Grauquells", name_en: "Springs of the Greylin",
    text_de: "Schmelzwasser der Grauen Berge fällt über Felsbänder ins Tal. Mit dem Langquell vereint wird daraus der Anduin, bei Framsburg im alten Land der Éothéod.",
    text_en: "Meltwater of the Grey Mountains falls over ledges into the vale. Joined by the Langwell it becomes the Anduin, by Framsburg in the old land of the Éothéod.",
    canon: "buch", source: "Nachrichten aus Mittelerde, „Cirion und Eorl“ (belegt: Greylin und Langwell; ergänzt: der Wasserfall)", draw: quellfall,
  },
  {
    id: "gebirge-norden-karsee", x: 4058, y: 709, stage: 2, scale: 0.55, up: 5.4, down: 5.6, half: 11.7, flat: true, clear: true,
    name_de: "Namenloser Bergsee", name_en: "Nameless tarn",
    text_de: "Ein Kar unter dem Hauptkamm hält das Schmelzwasser. Die Hälfte des Sees bleibt auch im Sommer unter Eis.",
    text_en: "A corrie below the main ridge holds the meltwater. Half the tarn stays under ice even in summer.",
    canon: "frei", source: "Frei ergänzt: Bergsee im Hochgebirge, passend zu den Flüssen, die hier entspringen", draw: karsee,
  },
  {
    id: "gebirge-norden-gletscher", x: 4352, y: 672, stage: 2, scale: 0.55, up: 16.5, down: 5, half: 8, clear: true, flat: true,
    name_de: "Gletscher am Nordhang", name_en: "Glacier on the northern slope",
    text_de: "Vom Kamm fließt blaues Eis nach Norden, der kalten Forodwaith entgegen. Am unteren Rand hat es einen Wall aus Schutt aufgeschoben.",
    text_en: "Blue ice flows north from the ridge towards the cold Forodwaith. At its lower edge it has pushed up a bank of rubble.",
    canon: "frei", source: "Frei ergänzt: Eis am Rand der Forodwaith, deren Kälte in HdR Anhang A, I.iii beschrieben ist", draw: gletscher,
  },
  {
    id: "gebirge-norden-brandhain", x: 4386, y: 731, stage: 2, scale: 0.5, up: 9, down: 4.5, half: 14, clear: true,
    name_de: "Verkohlter Hain", name_en: "Charred grove",
    text_de: "Alle Stämme neigen sich in dieselbe Richtung, weg von einem einzigen Feuerstoß. Hier wächst seit Menschengedenken nichts nach.",
    text_en: "Every trunk leans the same way, away from a single blast of fire. Nothing has grown back here in living memory.",
    canon: "buch", source: "Der Hobbit, Karte und Kapitel 1 (belegt: Dürre Heide als Ort der Großen Drachen; ergänzt: der Hain)", draw: brandhain,
  },
  {
    id: "gebirge-norden-schmelzhort", x: 4244, y: 768, stage: 3, scale: 0.46, up: 10.3, down: 3.8, half: 11.8, clear: true,
    name_de: "Geschmolzener Hort", name_en: "Melted hoard",
    text_de: "Gold ist hier wie Wasser über den Boden gelaufen. Von den Sieben Ringen der Zwerge heißt es, dass Drachenfeuer einige verzehrt habe.",
    text_en: "Gold has run across this floor like water. Of the Seven Rings of the Dwarves it is said that some were consumed by dragon-fire.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 2 (belegt: von Drachen vernichtete Ringe; ergänzt: dieser Hort)", draw: schmelzhort,
  },
  {
    id: "gebirge-norden-drachenhaut", x: 4412, y: 738, stage: 3, scale: 0.5, up: 5, down: 3.4, half: 10.5, clear: true,
    name_de: "Abgestreifte Haut", name_en: "Shed skin",
    text_de: "Trocken wie Pergament hängt eine Drachenhaut zwischen den Steinen. Der Wind lässt sie rascheln, sonst ist es still.",
    text_en: "Dry as parchment a dragon's skin hangs between the stones. The wind makes it rustle, otherwise all is silent.",
    canon: "frei", source: "Frei ergänzt: Spur der Drachen an der Dürren Heide (Drachen dort: Der Hobbit, Kapitel 1)", draw: drachenhaut,
  },
];
