/** Breeland: Bree, Stadel, Schlucht. Aufbau eines Eintrags: siehe index.js. */
export default {
  Bree: {
    site: {
      at: [3205.2, 1052.8], scale: 1, ring: 5.2, clear: 7.5,
      frame: [-6.5, -10.5, 6.5, 3.0, 0],
      finds: {},
    },
    bodies: [
      {
        load: () => import("../solid_bree.js"), make: "buildBree",
        plainBelow: 8, reach: 6.4, high: 2.5,
        tones: {
          STONE: ["STONE", "ROCK_D"],
          ROCK: ["BARK", "BARK_D"],
          ROOF: [["ROOF_R", 0.72], ["ROOF_RD", 0.76]],
          WALL: ["SAND", "SAND_D"],
          GREEN: [["HILL_M", 0.66], ["HILL_D", 0.70]],
        },
        row: 0.12, fray: 0, lawn: 0.42, dust: [0, 0, 1],
      },
    ],
  },
};
