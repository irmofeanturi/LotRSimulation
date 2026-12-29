/** Gondor und Süden: Dol Amroth, Pelargir, Umbar, Cair Andros, Linhir, Tarnost, Calembel, Ethring. Aufbau eines Eintrags: siehe index.js. */
/** In Pelargir führt der Körper die Küstenstraße selbst von Tor zu Tor und über den Sirith, die gezeichnete endet davor. */
export const roadToPelargir = (way) => {
  if (way.props.id !== "kuestenstrasse") return [way];
  const west = way.pts.filter(([x]) => x < 4021.6), east = way.pts.filter(([x]) => x > 4028.2), ends = west.at(-1)[0] > west[0][0] ? [[...west, [4021.7, 2057.8]], [[4028.4, 2054.6], ...east]] : [[[4021.7, 2057.8], ...west], [...east, [4028.4, 2054.6]]];
  return ends.map((pts) => ({ ...way, pts }));
};
const SEE = { plainBelow: 9, row: 0.12, fray: 0, dust: [0, 0, 1] };
const AMROTH = { ...SEE, load: () => import("../solid_dolamroth.js"), reach: 14 };
/** Heller Stein und graublauer Schiefer: Gondors Küste, etwas wärmer als Minas Tirith. ROCK ist hier Holz. */
const STADT = { STONE: [["WHITE", 0.96], ["STONE_L", 0.86]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROOF_BD", 1.04], ["ROOF_BD", 0.74]], WALL: [["WHITE_D", 0.95], ["STONE", 0.94]] };
const PELARGIR = { ...SEE, load: () => import("../solid_pelargir.js"), reach: 14 };
const ANDROS = { ...SEE, load: () => import("../solid_cairandros.js"), reach: 14.5 };
const SCHIFF = { STONE: ["WHITE", "STONE_L"], ROCK: ["BARK_L", "BARK_D"], ROOF: ["ROOF_B", "ROOF_BD"], WALL: ["WHITE", "WHITE_D"] };
const BAUM = { STONE: ["STONE_L", "STONE"], GREEN: [["MOSS", 0.86], ["LEAF_D", 0.96]] };

export default {
  "Dol Amroth": {
    // Auf der Landzunge südlich des Punkts: Der liegt mitten in der Bucht. Name auf der Wiese südlich der Burg
    site: { at: [3612.5, 2043], scale: 1, ring: 8, clear: 13, bare: 9, frame: [-7, -4, 13, 11, 1], hit: [1.5, 4], finds: {} },
    bodies: [
      { ...AMROTH, make: "buildAmrothRock", high: 5.5, tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.9], ["ROCK_D", 0.86]], WALL: [["STONE_L", 0.86], ["STONE", 0.88]], GREEN: [["HILL_M", 0.94], ["HILL_D", 1.0]] }, lawn: 1.6, floor: false },
      { ...AMROTH, make: "buildDolAmroth", high: 11, tones: STADT },
      { ...AMROTH, make: "buildAmrothTrees", high: 3, tones: BAUM, round: 1 },
      { ...AMROTH, make: "buildAmrothShips", high: 3, tones: SCHIFF, round: 1 },
    ],
  },
  Pelargir: {
    // Zu beiden Seiten des Sirith, wo er in den Anduin mündet, südlich vom Punkt des Orts. Name am Südufer unter der Stadt
    site: { at: [4028.5, 2061], scale: 1, ring: 8, clear: 13, bare: 11, frame: [-8, 3, 12, 27, 2], hit: [-0.5, -2.5], finds: {} },
    bodies: [
      { ...PELARGIR, make: "buildPelargir", high: 7, // GREEN ist hier der Boden der Höfe und Gassen
        tones: { ...STADT, STONE: [["WHITE", 0.92], ["STONE_L", 0.82]], ROOF: [["STONE", 0.66], ["ROCK_D", 0.74]], WALL: [["STONE_L", 0.9], ["STONE", 0.86]], GREEN: [["STONE_L", 0.74], ["STONE", 0.74]] } },
      { ...PELARGIR, make: "buildPelargirShips", high: 4, tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], GREEN: ["WHITE_D", "SAND"] } },
      { ...PELARGIR, make: "buildPelargirTrees", high: 2, tones: BAUM, round: 1 },
    ],
  },
  "Cair Andros": {
    // Die ganze Insel zwischen den Armen des Anduin. Name südlich unter dem Heck
    site: { at: [4130, 1809.5], scale: 1, ring: 8, clear: 12, bare: 6, frame: [-6, -8, 6, 18, 0], hit: [0, -7], finds: {} },
    bodies: [
      { ...ANDROS, make: "buildAndrosIsle", high: 4, tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.86], ["ROCK_D", 0.86]], WALL: [["STONE_L", 0.76], ["STONE", 0.78]], GREEN: [["HILL_M", 0.8], ["HILL_D", 0.88]] }, lawn: 0.35 },
      { ...ANDROS, make: "buildCairAndros", high: 7, tones: { ...STADT, STONE: [["WHITE_D", 0.95], ["STONE", 0.9]], ROOF: [["STONE", 0.66], ["ROCK_D", 0.74]] } },
      { ...ANDROS, make: "buildAndrosTrees", high: 4.5, tones: BAUM, round: 1 },
    ],
  },
};
