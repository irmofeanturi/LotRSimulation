/** Dunkle Festungen: Dol Guldur, Cirith Ungol, Durthang, Carach Angren. Aufbau eines Eintrags: siehe index.js. */
const ROCKY = [["ROCK_M", 0.68], ["ROCK_D", 0.7]], DEAD = [["ASH", 0.72], ["BARK_D", 0.9]];

export default {
  "Dol Guldur": { // Der Berg Amon Lanc gehört zum Körper, das Gelände ist hier eben
    site: { at: [4031.6, 1328.7], scale: 1, ring: 7.6, clear: 19, bare: 17, frame: [-7.5, -9, 7.5, 9, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_dolguldur.js"), make: "buildDolGuldur", plainBelow: 5, reach: 9.4, high: 9.4, // ROOF ist hier totes Holz, WALL das neuere Mauerwerk, GREEN der Waldboden am Fuß
        tones: { STONE: ["ASH", "TOWER_M"], ROCK: ROCKY, ROOF: DEAD, WALL: [["ROCK_M", 0.74], ["ROCK_D", 0.74]], GREEN: [["PINE_M", 0.72], ["PINE_D", 0.8]] }, row: 0.15, fray: 0, lawn: 0.3, dust: [0, 0, 1],
        tint: { papier: [0.80, 0.89, 1.02], farbe: [1, 1, 1.02], nacht: [1, 1, 1] } },
      { name: "Dol Guldur, Waldrand", load: () => import("../solid_dolguldur.js"), make: "buildGuldurWood", plainBelow: 4, reach: 19.6, high: 1.6, // wächst in der Ferne nicht mit. STONE ist hier Laub
        tones: { STONE: ["MIRK_M", "MIRK_D"], ROCK: ROCKY, ROOF: DEAD }, row: 60, fray: 0, dust: [0, 0, 1],
        tint: { papier: [0.72, 0.88, 1.02], farbe: [0.95, 0.95, 0.95], nacht: [1, 1, 1] } },
    ],
  },
};
