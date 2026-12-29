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
  Erech: { // Der Hügel liegt gleich westlich des Wegs, der Weg der Grauen Schar läuft an seinem Fuß vorbei
    site: { at: [3661.5, 1788.4], scale: 1, clear: 7, bare: 4, frame: [-7, -11.5, 2, -1, -2.6], hit: [-2.6, -2.6], finds: {} },
    bodies: [
      { load: () => import("../solid_erech.js"), make: "buildErech", plainBelow: 6, reach: 4.6, high: 2, lawn: 0.9, floor: false,
        tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.8], ["ROCK_D", 0.84]], GREEN: [["HILL_D", 0.96], ["HILL_D", 0.6]] }, row: 60, fray: 0, dust: [0, 0, 1] },
      { name: "Erech, Stein", load: () => import("../solid_erech.js"), make: "buildErechStone", plainBelow: 6, reach: 1.2, high: 2.6, floor: false, // WALL ist nackte Erde
        tones: { STONE: [["TOWER_M", 0.72], ["TOWER_D", 0.62]], WALL: [["EARTH", 0.52], ["BARK", 0.6]] }, row: 60, fray: 0, round: 1, dust: [0, 0, 1] },
    ],
  },
};
