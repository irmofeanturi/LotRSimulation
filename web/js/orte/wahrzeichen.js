/** Große Einzelstücke: Argonath, Moria-Westtor und -Osttor, Caras Galadhon, Thranduils Hallen, Höhlen des Goblinkönigs, Pfade der Toten. Aufbau eines Eintrags: siehe index.js. */
const GATE_FALL = 113; // erst wenn die Mondschrift erloschen ist
const GATE = { load: () => import("../solid_westgate.js"), plainBelow: 5, reach: 8, high: 13, // STONE sind hier die Linien aus Ithildin, ROOF der geglättete Fels
  tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROCK_M", 0.92], ["ROCK_D", 0.9]], WALL: ["ROCK_M", "ROCK_D"], GREEN: [["PINE_M", 0.8], ["PINE_D", 0.85]] }, row: 0.6, fray: 0, round: 1, dust: [0, 0, 1],
  pale: { papier: 0.2, farbe: 0.25, nacht: 0.8 } };

export default {
  Argonath: {
    // Der Strom läuft zwischen den Sockeln hindurch. Name unter der Schlucht
    site: { at: [4047.0, 1601.6], scale: 1, ring: 7, clear: 14, bare: 14, frame: [-9, -11, 11, 9, 1], finds: {} },
    bodies: [
      { load: () => import("../solid_argonath.js"), make: "buildArgonath", plainBelow: 6, reach: 6.8, high: 10.6, // ROOF ist hier der Stein der Könige
        tones: { STONE: ["STONE", "ROCK_D"], ROCK: ["ROCK_M", "ROCK_D"], ROOF: [["STONE_L", 1.0], ["STONE", 0.86]], WALL: ["STONE_L", "STONE"], GREEN: ["MOSS", "LEAF_D"] }, row: 0.4, fray: 0, round: 1, dust: [0, 0, 1] },
      { name: "Argonath, Schlucht", load: () => import("../solid_argonath.js"), make: "buildGorge", plainBelow: 7, reach: 19, high: 7.6, // bleibt in der Ferne im wahren Maßstab. WALL ist hier Laub
        tones: { STONE: ["STONE", "ROCK_D"], ROCK: [["ROCK_M", 0.9], ["ROCK_D", 0.92]], ROOF: ["ROCK_M", "ROCK_D"], WALL: ["LEAF_M", "LEAF_D"], GREEN: ["HILL_M", "HILL_D"] }, row: 0.3, fray: 0.3, lawn: 0.5, dust: [0, 0, 1] },
    ],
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
