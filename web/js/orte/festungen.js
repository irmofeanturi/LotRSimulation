/** Dunkle Festungen: Dol Guldur, Cirith Ungol, Durthang, Carach Angren. Aufbau eines Eintrags: siehe index.js. */
const ROCKY = [["ROCK_M", 0.68], ["ROCK_D", 0.7]], DEAD = [["ASH", 0.72], ["BARK_D", 0.9]];
const GONDOR = { // Turm: Mauerwerk Gondors, WALL dasselbe unter Ruß, ROOF altes Holz
  tones: { STONE: [["STONE", 0.96], ["ASH", 0.92]], ROOF: DEAD, WALL: [["ASH", 0.86], ["TOWER_M", 0.95]] }, row: 0.3, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.8, 0.78, 0.76], farbe: [1, 1, 1], nacht: [1.1, 1.1, 1.1] },
};
const EPHEL = { // STONE ist hier der Fels im Ton des Schattengebirges, WALL die Stufen, GREEN Erde am Fuß
  tones: { STONE: [["ROCK_M", 0.46], ["ROCK_D", 0.42]], ROOF: DEAD, WALL: [["STONE", 0.72], ["ASH", 0.8]], GREEN: [["MORD_M", 0.98], ["MORD_D", 1.0]] }, row: 0.02, fray: 0, lawn: 0.8, dust: [0, 0, 1],
  tint: { papier: [1.16, 0.99, 0.74], farbe: [1, 1, 1], nacht: [0.95, 0.97, 1.05] },
};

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
  "Cirith Ungol": { // Turm am Fuß der Nordwand, der Pass westlich davon. Höhen aus gebirge.bin
    site: { at: [4236.2, 1845.6], scale: 1, ring: 5.6, clear: 9, bare: 6, frame: [-9, -5, 8, 10, 1], finds: { "mordor-nah-zwei-waechter": { x: 4241.1, ground: 1847.6, high: 1.2, solid: true },
      "gebirge-mordor-stiegen": { x: 4221.6, ground: 1854.8, high: 0.3, solid: true }, "gebirge-mordor-kankras-lauer": { x: 4228.2, ground: 1847.7, high: 1.5, solid: true } } }, // Wächter, Stiegen und Stollen zeigt der Körper selbst
    bodies: [
      { load: () => import("../solid_cirithungol.js"), make: "buildCirithUngol", plainBelow: 6, reach: 6, high: 6.3, ...GONDOR },
      { name: "Cirith Ungol, Fels", at: [4232.8, 1848.2], load: () => import("../solid_cirithungol.js"), make: "buildUngolRock", plainBelow: 6, reach: 14.8, high: 6.3, ...EPHEL },
    ],
  },
};
