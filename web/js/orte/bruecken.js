/** Brücken und Furten: Brandyweinbrücke, Letzte Brücke, Tharbad, Bruinen-Furt, Sarn-Furt, Alte Furt, Furten des Isen, Poros-Furten. Aufbau eines Eintrags: siehe index.js. */
export default {
  "Brandywine Bridge": {
    site: {
      at: [3068.84, 1039.8], scale: 1,
      frame: [-7.4, -3.8, 4.4, 3.8, -1.4],
      finds: {}, clear: 8.5,
      gap: [[3065.04, 1039.39], [3072.64, 1040.21]], // hier übernimmt die 3D-Brücke samt Auffahrten (7,8 lang) die Große Oststraße
    },
    bodies: [{
      load: () => import("../solid_brandywine.js"), make: "buildBrandywine",
      reach: 7.4, high: 1.6, plainBelow: 9,
      tones: {
        STONE: ["STONE_L", "ROCK_D"], // graue Quader für Brücke, Pfeiler, Eisbrecher, Brüstung
        ROCK: [["STONE_L", 0.90], ["STONE", 0.86]], // helleres, abgetretenes Steinpflaster auf der Brücke (nicht kreidig)
        ROOF: [["BARK", 0.88], ["BARK_D", 0.84]], // gedämpfte braune Dächer (nicht gelb)
        WALL: [["SAND", 0.78], ["EARTH", 0.86]], // Straßenfarbe für Auffahrten-Übergang und Hausputz
        GREEN: [["HILL_M", 0.90], ["LEAF_D", 0.92]],
      },
      tint: { papier: [0.88, 0.86, 0.84], farbe: [0.80, 0.83, 0.88], nacht: [0.88, 0.91, 0.97] },
      row: 0.13, fray: 0, lawn: 0.25, dust: [0, 0, 1],
    }],
  },
};
