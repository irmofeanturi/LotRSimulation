/** Große Einzelstücke: Argonath, Moria-Westtor und -Osttor, Caras Galadhon, Thranduils Hallen, Höhlen des Goblinkönigs, Pfade der Toten. Aufbau eines Eintrags: siehe index.js. */
const GATE_FALL = 113; // erst wenn die Mondschrift erloschen ist
const GATE = { load: () => import("../solid_westgate.js"), plainBelow: 5, reach: 8, high: 13, // STONE sind hier die Linien aus Ithildin, ROOF der geglättete Fels
  tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROCK_M", 0.92], ["ROCK_D", 0.9]], WALL: ["ROCK_M", "ROCK_D"], GREEN: [["PINE_M", 0.8], ["PINE_D", 0.85]] }, row: 0.6, fray: 0, round: 1, dust: [0, 0, 1],
  pale: { papier: 0.2, farbe: 0.25, nacht: 0.8 } };

const MALLORN = { tones: { STONE: [["WHITE", 0.95], ["WHITE_D", 0.88]], ROCK: [["MALL_M", 1.04], ["MALL_M", 0.62]], ROOF: [["MALL_BARK", 0.9], ["SNOW_S", 0.56]], WALL: [["MALL_BARK", 0.96], ["MALL_BARK", 0.66]], GREEN: [["MALL_L", 0.9], ["MALL_M", 0.74]] }, row: 0.08, fray: 0, round: 1, dust: [0, 0, 1] }; // wie das Laub in field_layer.js
const GALADHON_FRAME = [-8, -17, 8, 1.6, 0]; // zählt vom Namenspunkt südlich der Brücke. Stadt und Spiegel heißen auf der Karte gleich, deshalb derselbe Rahmen

export default {
  Argonath: {
    // Der Strom läuft zwischen den Sockeln hindurch. Name unter der Schlucht
    site: { at: [4047.0, 1601.6], scale: 1, ring: 7, clear: 14, bare: 14, frame: [-9, -11, 11, 9, 1], finds: {} },
    bodies: [
      { load: () => import("../solid_argonath.js"), make: "buildArgonath", plainBelow: 6, reach: 6.8, high: 10.6, // ROOF ist hier der Stein der Könige
        tones: { STONE: ["STONE", "ROCK_D"], ROCK: ["ROCK_M", "ROCK_D"], ROOF: [["STONE_L", 1.0], ["STONE", 0.86]], WALL: ["STONE_L", "STONE"], GREEN: ["MOSS", "LEAF_D"] }, row: 0.4, fray: 0, round: 1, dust: [0, 0, 1] },
    ],
  },
  "Caras Galadhon": {
    // Hügel zwischen Silberlauf und Anduin. Der Stieg aus Moria kommt von Westen und endet südlich vor der Brücke
    site: { at: [3822.0, 1332.5], scale: 1, ring: 7, clear: 10, bare: 7.2, frame: GALADHON_FRAME, finds: {} },
    bodies: [
      { load: () => import("../solid_carasgaladhon.js"), make: "buildGaladhonHill", plainBelow: 9, reach: 8.8, high: 3.2, // ROCK ist hier schattiges Gras, WALL der Weg
        tones: { STONE: [["WHITE", 0.86], ["WHITE_D", 0.84]], ROCK: [["LEAF_M", 0.8], ["LEAF_D", 0.86]], ROOF: ["WHITE_D", "STONE"], WALL: ["STONE_L", "STONE"], GREEN: [["MOSS", 0.92], ["LEAF_M", 0.74]] }, row: 0.08, fray: 0, lawn: 0.34, dust: [0, 0, 1] },
      { load: () => import("../solid_carasgaladhon.js"), make: "buildCarasGaladhon", plainBelow: 9, reach: 7, high: 8.4, // GREEN und ROCK sind Mallornlaub, ROOF Rinde, WALL Holz, STONE Hallen und Dächer
        ...MALLORN },
      { load: () => import("../solid_carasgaladhon.js"), make: "buildGaladhonGrove", plainBelow: 14, reach: 10.4, high: 3.4, ...MALLORN },
      { load: () => import("../solid_carasgaladhon.js"), make: "buildGaladhonLamps", plainBelow: 9, reach: 7, high: 7,
        tones: { STONE: ["SNOW", "WHITE"], ROCK: ["WHITE", "WHITE"], ROOF: ["WHITE", "WHITE"], WALL: ["WHITE", "WHITE"], GREEN: ["WHITE", "WHITE"] }, row: 0.08, fray: 0, dust: [0, 0, 1], pale: { papier: 0, farbe: 0, nacht: 1 } },
    ],
  },
  "Mirror of Galadriel": { // der Spiegel steht jetzt in der Mulde am Südhang der Stadt, seine Zeichnung südlich davon fällt weg
    site: { at: [3824.35, 1335.55], scale: 1, frame: GALADHON_FRAME, finds: {}, hit: [0.35, -8.6] },
    bodies: [],
  },
  "West Gate": {
    site: { at: [3626.0, 1309.5], scale: 1, ring: 6, clear: 13, bare: 13, frame: [-9, -13, 9, 11, 0],
      finds: { "rhovanion-westtor-bruch": { x: 3626.1, ground: 1309.4, high: 4.8, solid: true } },
      signs: { entry: "moria_west_gate", at: [3626.1, 1308.0], face: Math.PI / 2 + 0.12, foot: 4.75, farFoot: 2.4, tall: 4.8, reach: 8, top: 13 } }, // hier leuchtet die Mondschrift auf der Tür
    bodies: [
      { ...GATE, make: "buildWestGate", until: GATE_FALL },
      { ...GATE, make: "buildWestGateBroken", from: GATE_FALL },
      { name: "Westtor, Felswand", load: () => import("../solid_westgate.js"), make: "buildGateCliff", plainBelow: 7, reach: 17, high: 21, // bleibt in der Ferne im wahren Maßstab. ROOF ist hier Wasser
        tones: { STONE: ["ROCK_M", "ROCK_D"], ROCK: [["ROCK_M", 0.8], ["ROCK_D", 0.84]], ROOF: [["WATER", 0.74], ["WATER", 0.6]], WALL: ["ROCK_M", "ROCK_D"], GREEN: ["PINE_M", "PINE_D"] }, row: 0.3, fray: 0, dust: [0, 0, 1] },
    ],
  },
};
