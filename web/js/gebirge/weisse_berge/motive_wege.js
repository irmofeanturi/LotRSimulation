/** Entdeckungen entlang der alten Wege: Steinkarrental, Leuchtfeuer, Halifirien, Mindolluin. */

import { TONE as T, blob, lerp } from "../../hires_art.js";
import { MAT, ROOF, cliff, house, line, oval, path, rect, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { horse, man, menhir, shade } from "./motive_figuren.js";

/** Alter Steinbruch: Stufen im Fels, halb gelöste Quader, ein Hebebaum, unten der Karrenweg. */
function quarry(p) {
  soil(p, 1, 1, 19, 4.5, T.STONE_L);
  cliff(p, [[-20, 2], [-19, -6], [-15, -12], [-10, -14], [-7, -19], [0, -21], [6, -18], [10, -19], [15, -12], [19, -8], [21, 2]], 5);
  p.group(); // abgebaute Bänke: helle Stufen, die senkrecht in den Berg geschnitten sind
  for (const [x0, x1, y0, y1] of [[-9, 9, -14, -9.5], [-12, 11, -9.5, -5], [-14, 13, -5, 0.4]]) {
    shape(p, 0, T.STONE_L, [[x0, y1], [x0 + 0.7, y0], [x1 - 0.5, y0 + 0.3], [x1, y1]], 0.24);
    p.add(2, T.STONE, [[lerp(x0, x1, 0.72), y1], [lerp(x0, x1, 0.7), y0 + 0.2], [x1 - 0.5, y0 + 0.3], [x1, y1]]);
    p.add(2, T.WHITE, [[x0 + 0.7, y0], [x1 - 0.5, y0 + 0.3], [x1 - 0.7, y0 + 0.8], [x0 + 0.9, y0 + 0.6]]);
    for (let i = 0; i < 7; i++) { const x = lerp(x0 + 1, x1 - 1, (i + p.rng()) / 7); line(p, 3, T.HATCH, [[x, y0 + 0.8], [x + 0.1, y1 - p.rng() * 2]], 0.18, 0.08); }
  }
  for (const [x, y, w, h] of [[-9, 1.2, 3.6, 2.2], [-4.6, 2, 3, 1.8], [8.6, 1.8, 3.4, 2]]) { // Quader, die liegen blieben
    p.group(); shade(p, x, y, w * 0.6);
    shape(p, 1, T.STONE_L, rect(x - w / 2, y - h, x + w / 2, y), 0.2);
    p.add(3, T.STONE, rect(x + w * 0.2, y - h, x + w / 2, y));
    shape(p, 3, T.WHITE_D, [[x - w / 2, y - h], [x - w / 2 + 0.7, y - h - 0.7], [x + w / 2 + 0.6, y - h - 0.7], [x + w / 2, y - h]], 0.14);
  }
  p.group(); // Hebebaum mit gerissenem Seil
  for (const [a, b] of [[-1, 1.6], [4.2, 1.6]]) line(p, 0, T.BARK_D, [[a, b], [1.6, -10]], 0.55, 0.45);
  line(p, 1, T.BARK, [[-4.6, -8.2], [7.4, -11.4]], 0.6, 0.4);
  line(p, 2, T.INK, [[-4.2, -8.2], [-4.4, -5], [-3.9, -3.4]], 0.16, 0.1);
  rubble(p, 13, 1.8, 5, 9); rubble(p, -15, 1.6, 4, 7); tufts(p, 0, 3, 18, 1.6);
}

/** Zerbrochener Steinkarren am zugewachsenen Weg. */
function stoneWain(p) {
  path(p, [[-17, 3], [-8, 0.6], [4, 1.4], [17, -1.4]], 5, 4);
  p.group();
  for (const o of [-1, 1.2]) line(p, 0, T.HATCH, [[-15, 2.4 + o], [-7, 0.4 + o], [4, 1.2 + o], [15, -1.2 + o]], 0.35, 0.25);
  const wheel = (x, y, r, flat) => {
    p.group(); shape(p, 0, T.BARK, oval(x, y, r * flat, r), 0.22); p.add(1, T.HATCH, oval(x, y, r * flat * 0.76, r * 0.76));
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.4; line(p, 2, T.BARK_L, [[x, y], [x + Math.cos(a) * r * flat * 0.86, y + Math.sin(a) * r * 0.86]], 0.42, 0.34); }
    p.add(3, T.BARK_D, oval(x, y, r * flat * 0.2, r * 0.2, 9));
  };
  wheel(5.6, -3, 2.9, 0.62);
  p.group(); shade(p, 0, 0.6, 8, 1.2);
  shape(p, 1, T.BARK_L, [[-8, -1.4], [7.4, -5.4], [8, -4], [-7.4, 0.4]], 0.24); // Pritsche, vorn eingesunken
  p.add(3, T.BARK_D, [[-7.6, -0.2], [7.8, -4.4], [8, -4], [-7.4, 0.4]]);
  for (let i = 0; i < 5; i++) line(p, 4, T.BARK_D, [[-6 + i * 3, -1.7 - i * 0.8], [-5.8 + i * 3, -0.2 - i * 0.8]], 0.2, 0.2);
  p.group(); // der Quader liegt noch darauf
  shape(p, 0, T.STONE_L, [[-3.6, -2.6], [-3.9, -6.6], [3, -8.4], [3.6, -4.4]], 0.24);
  p.add(2, T.STONE, [[1.2, -3.8], [0.8, -7.8], [3, -8.4], [3.6, -4.4]]);
  p.add(3, T.MOSS, [[-3.9, -6.6], [3, -8.4], [3, -7.8], [0.4, -6.4], [-1.8, -6.4], [-3.7, -5.4]]);
  wheel(-1.4, -0.8, 3, 0.95);
  wheel(-12.6, 2, 2.9, 1.15);
  line(p, 3, T.BARK, [[-7.6, -0.6], [-12.4, -0.2], [-15.6, 1]], 0.5, 0.3);
  for (const x of [-9, -3, 4, 9]) tufts(p, x, 2.6, 2.6, 0.8);
}

/** Wachhaus unter dem Leuchtfeuer: Stall, Tränke, gesattelte Pferde und ein Bote. */
function relay(p) {
  soil(p, 0, 1, 15, 3.6, T.EARTH);
  path(p, [[-16, 3.6], [-6, 2.6], [5, 3], [16, 1.2]], 2.4, 1.8);
  house(p, -6, 0, 10, 4.6, MAT.stone, ROOF.dark, { win: 2, door: 0.5, chimney: "smoke", rh: 3.6 });
  p.group(); // offener Stall mit Schrägdach
  shape(p, 0, T.BARK_D, rect(0.6, -4.4, 11, 0), 0.2);
  for (const x of [0.8, 4.2, 7.6, 11]) shape(p, 2, T.BARK_L, rect(x - 0.25, -4.6, x + 0.25, 0.1), 0.12);
  shape(p, 4, T.TOWER_M, [[0, -4.2], [1.2, -6.6], [11, -6.4], [12, -4]], 0.24);
  for (let i = 0; i < 6; i++) line(p, 6, T.HATCH, [[1.6 + i * 1.7, -6.5], [1 + i * 1.9, -4.2]], 0.14, 0.14);
  horse(p, 6.2, 1.8, 3.9, { tone: T.BARK, saddle: T.WHITE_D });
  horse(p, 11.2, 2.8, 3.8, { tone: T.STONE_L, mane: T.STONE, dir: -1, graze: true });
  man(p, -5.4, 3, 4.9, { cloak: T.ROOF_B, arm: "rein" });
  p.group(); shape(p, 0, T.STONE, rect(-3.6, 1.6, 0, 2.8), 0.16); p.add(2, T.WATER_L, rect(-3.4, 1.6, -0.2, 2));
  tufts(p, 0, 3.6, 14, 1);
}

/** Der Weg zum Heiligen Berg: Steine am Rand, dann die uralte Treppe unter Birken. */
function holyStair(p) {
  soil(p, 0, 0, 11, 4, T.MOSS);
  cliff(p, [[-3, 2], [-1.6, -5], [1.6, -9], [4, -15], [7, -18], [10, -18.6], [12, -14], [15, -12], [17, -6], [19, 2]], 9.5);
  path(p, [[-14, 3.4], [-9, 1.6], [-4, 1.8], [0, 0]], 1.8, 1.6, T.STONE_L);
  p.group();
  for (let i = 0; i < 13; i++) { // Stufen, nach oben schmaler
    const f = i / 12, x = lerp(0.6, 8.6, f) + Math.sin(f * 5) * 0.8, y = lerp(0.4, -16.4, f), w = lerp(4.4, 1.9, f);
    shape(p, i * 2, i % 4 === 2 ? T.STONE : T.STONE_L, [[x - w / 2, y], [x - w / 2 + 0.2, y - 0.95], [x + w / 2, y - 1.05], [x + w / 2 + 0.2, y - 0.1]], 0.13);
    p.add(i * 2 + 1, T.HATCH, rect(x - w / 2, y - 0.28, x + w / 2, y));
  }
  for (const [x, y, h] of [[-12, 1.6, 4], [-7.4, 0.2, 4.8], [-3.6, -0.6, 4.2], [-9.4, 5, 3.6], [-4, 4.4, 4]]) menhir(p, x, y, 1.7, h);
  for (const [x, y, h] of [[-9.8, -1.6, 13], [-5.4, -2.6, 15], [17, 1.6, 11]]) birch(p, x, y, h);
  tufts(p, -4, 3.4, 11, 1.8);
}

function birch(p, x, y, h) {
  p.group();
  line(p, 0, T.INK, [[x, y], [x + h * 0.03, y - h * 0.5], [x - h * 0.01, y - h * 0.95]], h * 0.06, h * 0.025);
  line(p, 1, T.WHITE, [[x, y], [x + h * 0.03, y - h * 0.5], [x - h * 0.01, y - h * 0.95]], h * 0.045, h * 0.015);
  for (let i = 0; i < 4; i++) line(p, 2, T.INK, [[x - h * 0.012, y - h * (0.1 + i * 0.1)], [x + h * 0.02, y - h * (0.105 + i * 0.1)]], 0.14, 0.05);
  for (let i = 0; i < 9; i++) { const a = p.rng() * 6.28, r = Math.sqrt(p.rng()); p.add(3 + (i % 3), i % 3 ? T.LEAF_L : T.LEAF_Y, blob(x + Math.cos(a) * r * h * 0.17, y - h * 0.7 + Math.sin(a) * r * h * 0.23, h * 0.085, h * 0.07, 9, p.rng, 0.22)); }
}

const HDR = "Der Herr der Ringe";
export const DETAILS = [
  {
    id: "gebirge-weisse_berge-steinbruch", x: 3996, y: 1848, stage: 2, scale: 0.5, up: 22, down: 4, half: 21, on: "any", clear: true,
    name_de: "Der alte Steinbruch", name_en: "The Old Quarry",
    text_de: "Hier brach Gondor in seiner großen Zeit den Stein für seine Bauten. Die Stufen im Fels sind geblieben, der Weg der schweren Karren ist unter Kiefern verschwunden.",
    text_en: "In its great days Gondor cut the stone for its buildings here. The steps in the rock remain. The road of the heavy wains has vanished under the pines.",
    canon: "buch", source: `${HDR}, Buch V, Kapitel 5`, draw: quarry,
  },
  {
    id: "gebirge-weisse_berge-steinkarren", x: 4019, y: 1849, stage: 4, scale: 0.46, up: 10, down: 5, half: 18, on: "any", clear: true,
    name_de: "Ein liegen gebliebener Steinkarren", name_en: "A Stranded Stone-wain",
    text_de: "Achse gebrochen, Quader noch auf der Pritsche. Im Tal erinnern sich nur die Waldmenschen an den Weg, auf dem Rohans Reiter ungesehen nach Minas Tirith kommen.",
    text_en: "A broken axle, the block still on its bed. Only the woodmen remember this road, by which the Riders of Rohan reach Minas Tirith unseen.",
    canon: "buch", source: `${HDR}, Buch V, Kapitel 5 (Weg der Steinkarren, der Karren selbst ist ergänzt)`, draw: stoneWain,
  },
  {
    id: "gebirge-weisse_berge-botenpferde", x: 4027, y: 1799, stage: 3, scale: 0.5, up: 16, down: 5, half: 17, on: "any", clear: true,
    name_de: "Pferdewechsel unter dem Leuchtfeuer", name_en: "Post-horses below the Beacon",
    text_de: "Bei den Wachen der Leuchtfeuer stehen immer schnelle Pferde bereit. So reitet ein Bote Gondors ohne Rast bis nach Rohan.",
    text_en: "Swift horses always stand ready with the beacon-wardens, so that an errand-rider of Gondor can reach Rohan without a rest.",
    canon: "buch", source: `${HDR}, Buch V, Kapitel 1`, draw: relay,
  },
  {
    id: "gebirge-weisse_berge-heilige-treppe", x: 3803, y: 1768, stage: 3, scale: 0.55, up: 20, down: 6, half: 20, on: "any", clear: true,
    name_de: "Die Treppe zum Halifirien", name_en: "The Stair of Halifirien",
    text_de: "Von der Straße führt ein Pfad durch das Flüsternde Holz. Wo die Bäume enden, beginnt eine uralte Treppe zum Heiligen Berg, auf dem Elendil lange im Geheimen lag.",
    text_en: "A path leads from the road through the Whispering Wood. Where the trees end, an ancient stair climbs the holy hill where Elendil long lay in secret.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Cirion und Eorl", draw: holyStair,
  },
];
