/** Ruinen: Wetterspitze, Fornost, Annúminas, Ost-in-Edhil, Carn Dûm, Framsburg, Amon Hen. Aufbau eines Eintrags: siehe index.js. */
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
};
