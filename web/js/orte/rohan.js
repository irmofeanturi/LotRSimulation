/** Rohan: Dunharg, Aldburg, Grimslade, Eorls Hügel. Aufbau eines Eintrags: siehe index.js. */
export default {
  Dunharrow: { // Felsstufe und Firienfeld macht das Gelände (weisse_berge/gebirge.js)
    site: { at: [3680, 1733], scale: 1, clear: 9, bare: 8, frame: [-8, -9, 17, 15.5, 3], finds: { "gondor-pukel-maenner": { x: 3672, ground: 1741.4, high: 5, solid: true } } },
    bodies: [
      { load: () => import("../solid_dunharrow.js"), make: "buildDunharrow", plainBelow: 9, reach: 16.5, high: 10.5, // WALL ist Zelttuch, ROOF grünes Tuch, GREEN Tannen
        tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.84]], ROCK: [["STONE", 0.86], ["ROCK_D", 0.92]], ROOF: [["LEAF_M", 0.8], ["LEAF_D", 0.86]], WALL: [["WHITE", 0.96], ["WHITE_D", 0.8]], GREEN: [["PINE_D", 0.84], ["PINE_D", 0.56]] }, row: 0.2, fray: 0, dust: [0, 0, 1] },
    ],
  },
  Aldburg: { // ebener Platz am Fuß der Berge: grund in rand/gebirge.js. Die Straße läuft 2 nördlich des Tors vorbei
    site: { at: [3735, 1711], scale: 1, ring: 5.5, clear: 9.5, bare: 8, frame: [-6.5, -7.5, 6.5, 5.6, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_aldburg.js"), make: "buildAldburg", plainBelow: 8, reach: 9.6, high: 3,
        tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.86]], ROCK: [["EARTH", 0.84], ["BARK", 0.88]], ROOF: [["THATCH", 0.74], ["THATCH_D", 0.74]], WALL: [["BARK", 0.96], ["BARK_D", 0.9]], GREEN: [["HILL_M", 0.78], ["HILL_D", 0.76]] }, row: 0.12, fray: 0, lawn: 0.4, dust: [0, 0, 1] },
    ],
  },
};
