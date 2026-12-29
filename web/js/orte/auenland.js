/** Auenland: Hobbingen, Wasserau, Michelbinge, Tuckbühl, Bockenburg, Wegscheid, Budgefurt, Dachsbauten, Nadelhohl, Langgrund, Haferbarton, Grünfeld, Niemandsflasche. Aufbau eines Eintrags: siehe index.js. */
export default {
  Hobbiton: {
    site: {
      at: [2985.0, 1024.8], scale: 1, ring: 5.2, clear: 6.5,
      frame: [-6.5, -11.0, 6.5, -1.5, -1.1],
      finds: {},
    },
    bodies: [
      {
        load: () => import("../solid_hobbiton.js"), make: "buildHobbiton",
        plainBelow: 8, reach: 6.4, high: 2.5,
        tones: {
          STONE: ["STONE", "ROCK_D"],
          ROCK: ["BARK", "BARK_D"],
          ROOF: [["THATCH", 0.80], ["THATCH_D", 0.82]],
          WALL: ["SAND", "SAND_D"],
          GREEN: [["HILL_M", 0.66], ["HILL_D", 0.70]],
        },
        row: 0.12, fray: 0, lawn: 0.5, dust: [0, 0, 1],
      },
      {
        at: [2998.0, 1037.4], scale: 1,
        load: () => import("../solid_hobbiton.js"), make: "buildMill",
        plainBelow: 8, reach: 2.4, high: 1.8,
        tones: {
          STONE: ["STONE", "ROCK_D"],
          ROCK: ["BARK", "BARK_D"],
          ROOF: [["THATCH", 0.80], ["THATCH_D", 0.82]],
          WALL: ["SAND", "SAND_D"],
          GREEN: [["HILL_M", 0.82], ["HILL_D", 0.84]],
        },
        row: 0.12, fray: 0, lawn: 0.35, dust: [0, 0, 1],
      },
    ],
  },
};
