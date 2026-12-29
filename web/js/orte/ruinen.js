/** Ruinen: Wetterspitze, Fornost, Annúminas, Ost-in-Edhil, Carn Dûm, Framsburg, Amon Hen. Aufbau eines Eintrags: siehe index.js. */
const ANGMAR = { // Carn Dûm: STONE blauschwarzes Mauerwerk, WALL bereifte Kanten, ROOF Eis, GREEN Schnee
  tones: { STONE: [["ROCK_D", 0.74], ["ROCK_D", 0.56]], WALL: [["ROCK_M", 0.92], ["ROCK_D", 0.95]], ROOF: [["SNOW_S", 0.86], ["SNOW_S", 0.68]], GREEN: [["SNOW_S", 0.96], ["SNOW_S", 0.8]] }, row: 0.32, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.72, 0.76, 0.86], farbe: [0.9, 0.95, 1.06], nacht: [1.1, 1.15, 1.25] },
};
const ANGMARFELS = { // STONE ist hier der Fels des Nebelgebirges, WALL dunkle Rinnen
  tones: { STONE: [["ROCK_M", 0.64], ["ROCK_D", 0.62]], WALL: [["ROCK_D", 0.5], ["ROCK_D", 0.4]], ROOF: [["SNOW_S", 0.86], ["SNOW_S", 0.68]], GREEN: [["SNOW_S", 0.96], ["SNOW_S", 0.8]] }, row: 60, fray: 0, dust: [0, 0, 1],
  tint: { papier: [1, 0.95, 0.88], farbe: [1.03, 0.96, 0.88], nacht: [0.95, 0.97, 1.05] },
};

export default {
  Weathertop: {
    site: {
      at: [3329.5, 1070.5], scale: 1,
      frame: [-12, -18, 12, 22, 0], // Name bleibt unter dem Fuß des Bergs, Klickfläche deckt Kuppe und Hang ab
      finds: { "eriador-gandalfs-zeichen": { x: 3329.65, ground: 1070.55, high: 13.8 } },
    },
    bodies: [{
      load: () => import("../solid_weathertop.js"), make: "buildWeathertop",
      reach: 7.8, high: 14.6, plainBelow: 8,
      tones: {
        STONE: ["STONE_L", "ROCK_D"], // verwitterter grauer Arnor-Stein, dicht am Fels des Bergs
        ROCK: [["ROCK_M", 0.94], ["ROCK_D", 0.92]], // Felsblöcke der Mulde und Hangsteine
        ROOF: [["ROCK_M", 0.84], ["ROCK_D", 0.86]], // ausgetretener graubrauner Bergpfad des Aufgangs
        WALL: [["STONE", 0.92], ["ROCK_D", 0.90]], // Platten, Stufen und Mauerkrone
        GREEN: [["HILL_D", 0.86], ["LEAF_D", 0.90]], // matte Grasbüschel und verkrüppelte Büsche
      },
      tint: { papier: [0.90, 0.87, 0.82], farbe: [0.82, 0.82, 0.84], nacht: [0.90, 0.90, 0.94] },
      row: 0.13, fray: 0, lawn: 0.35, dust: [0, 0, 1],
    }],
  },
  "Carn Dûm": { // Der Ort steht 76/9 neben seinem Punkt in den Kartendaten (shore.js), im Sattel zwischen zwei Schneegipfeln. Höhen aus gebirge.bin
    site: { at: [3492, 666], scale: 1, ring: 9, clear: 16, bare: 10, frame: [68, -12, 85, 23, 76], finds: {} }, // frame zählt vom Punkt der Kartendaten, daher mit 76/9
    bodies: [
      { load: () => import("../solid_carndum.js"), make: "buildCarnDum", plainBelow: 6, reach: 9.6, high: 24, ...ANGMAR },
      { name: "Carn Dûm, Fels", at: [3492, 666], load: () => import("../solid_carndum.js"), make: "buildCarnRock", plainBelow: 6, reach: 18.8, high: 19, ...ANGMARFELS },
    ],
  },
};
