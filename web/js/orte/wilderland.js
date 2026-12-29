/** Wilderland: Erebor, Rabenberg, Seestadt, Thal, Beorns Haus. Aufbau eines Eintrags: siehe index.js. */
const LOOK = { // ROOF ist hier alter, vom Drachen geschwärzter Stein, WALL Pflaster
  tones: { STONE: [["STONE_L", 0.9], ["STONE", 0.88]], ROCK: [["ROCK_M", 0.96], ["ROCK_D", 0.97]], ROOF: [["ASH", 0.9], ["TOWER_M", 0.9]], WALL: ["STONE", "ROCK_D"], GREEN: [["HILL_D", 0.92], ["PINE_M", 0.95]] }, row: 0.2, fray: 0, dust: [0, 0, 1],
};

export default {
  "Lonely Mountain": { // Der Berg selbst steht im Gelände. Der Punkt liegt an der Schwelle des Haustors, dort tritt der Eilend aus
    site: { at: [4337.5, 881.9], scale: 1, ring: 5, clear: 7, bare: 5, frame: [-6, -14, 9, 4, 1.5], finds: { "rhovanion-nah-erebor-tor": { x: 4337.5, ground: 882.4, high: 0.8, solid: true } } },
    bodies: [{ load: () => import("../solid_erebor.js"), make: "buildErebor", plainBelow: 5, reach: 6.2, high: 13.5, ...LOOK },
      { name: "Erebor, Fels", load: () => import("../solid_erebor.js"), make: "buildEreborRock", plainBelow: 5, reach: 5.8, high: 14, ...LOOK, round: 1, tones: { ...LOOK.tones, ROCK: [["ROCK_M", 1.02], ["ROCK_D", 0.84]], GREEN: [["HILL_D", 1.12], ["HILL_D", 0.82]] } }],
  },
  Ravenhill: { // auf dem Kamm der kleinen Kuppe gleich beim Ortspunkt
    site: { at: [4322, 894.45], scale: 1, clear: 2.5, frame: [-4, -9, 3, 1, -0.5], finds: {} },
    bodies: [{ load: () => import("../solid_erebor.js"), make: "buildRavenhill", plainBelow: 5, reach: 2.4, high: 5.2, ...LOOK }],
  },
};
