/** Naturorte: Henneth Annûn, Carrock, Entthing, Totensümpfe, Erech, Cormallen, Tumladen, Die drei Steintrolle. Aufbau eines Eintrags: siehe index.js. */
import { RAUROS } from "../water_sites.js";

export default {
  Rauros: { // Schlucht und Sturz liegen tiefer als das Land (pit), der Umriss steht in water_sites.js
    site: { at: RAUROS.at, scale: 1, ring: 6, clear: 16, bare: 15, frame: [-10, -4, 10, 8, 0], finds: { "gondor-rauros": { x: RAUROS.at[0], ground: RAUROS.at[1] + 1, high: 0, solid: true } } },
    bodies: [
      { load: () => import("../solid_rauros.js"), make: "buildRauros", pit: true, plainBelow: 6, reach: 37, high: 1,
        tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.88], ["ROCK_D", 0.92]], GREEN: ["GRASS", "LEAF_D"] }, row: 0.3, fray: 0, dust: [0, 0, 1] },
    ],
  },
};
