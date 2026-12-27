/**
 * Weißes Gebirge (Ered Nimrais) mit Dwimorberg und Leuchtfeuer-Bergen. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Weißes Gebirge", shapes: [[3790, 1820, 360, 105], [3420, 1800, 110, 80], [3560, 1725, 175, 120]], style: { form: "chalk", slim: 1.06, tall: 1.06 },
    land: { rough: 1.1, facet: 0.8, grain: 0.95, snow: 0.55, meadow: 0.2, relief: 1.1, rock: ["ROCK_L", "SNOW_S", 0.25] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [];

/** Berge mit eigenem Namen. */
export const HEROES = {
  mtn_crag_0: { form: "haunted", tones: "grim", slim: 0.8, tall: 0.66, dy: -13 }, // Dwimorberg: Dunharg liegt darüber, das Dunkle Tor an seinem Fuß
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe relief_shape.js. */
export const TERRAIN = [];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Weißes Gebirge: helle Pyramiden, die ein scharfer Grat verbindet, weite Schneefelder
  chalk: {
    crests: [
      [[-1, 0], [-0.64, 0.36], [-0.44, 0.58], [-0.32, 0.5], [0, 1], [0.2, 0.66], [0.34, 0.76], [0.62, 0.34], [1, 0]],
      [[-1, 0], [-0.52, 0.52], [-0.34, 0.78], [-0.2, 0.68], [0.08, 1], [0.38, 0.56], [0.66, 0.3], [1, 0]],
      [[-1, 0], [-0.6, 0.42], [-0.2, 0.9], [-0.1, 1], [0.14, 0.7], [0.36, 0.86], [0.5, 0.62], [0.7, 0.32], [1, 0]],
    ],
    zig: 0.06, meadow: 0.2, snow: { cap: 0.56, teeth: 0.12 }, marks: ["planes"], side: 0.3, hatch: 0,
  },
  // Leuchtfeuer von Gondor: Vorberge des Weißen Gebirges, eine Flanke steil, eine mit Schultern, oben frei für das Feuer
  beacon: {
    crests: [
      [[-1, 0], [-0.78, 0.16], [-0.58, 0.42], [-0.45, 0.4], [-0.26, 0.74], [-0.05, 1], [0.06, 0.98], [0.2, 0.7], [0.33, 0.6], [0.55, 0.2], [1, 0]],
      [[-1, 0], [-0.62, 0.26], [-0.38, 0.62], [-0.27, 0.6], [-0.05, 0.99], [0.06, 1], [0.24, 0.64], [0.4, 0.46], [0.52, 0.5], [0.74, 0.17], [1, 0]],
      [[-1, 0], [-0.7, 0.34], [-0.56, 0.36], [-0.34, 0.55], [-0.18, 0.84], [-0.04, 1], [0.06, 0.97], [0.3, 0.56], [0.62, 0.3], [1, 0]],
    ],
    jag: 0.03, zig: 0.07, meadow: 0.34, marks: ["planes", "ribs", "wood"], side: 0, hatch: 0,
  },
  // Rücken, mit denen ein Leuchtfeuer-Berg ins Gebirge ausläuft
  shoulder: {
    crests: [
      [[-1, 0], [-0.6, 0.44], [-0.36, 0.7], [-0.2, 0.66], [0.04, 1], [0.3, 0.62], [0.6, 0.36], [1, 0]],
      [[-1, 0], [-0.66, 0.3], [-0.3, 0.86], [-0.12, 1], [0.16, 0.74], [0.34, 0.78], [0.66, 0.3], [1, 0]],
    ],
    jag: 0.03, zig: 0.06, meadow: 0.4, marks: ["ribs"], side: 0, hatch: 0,
  },
  // Dwimorberg: ein schwarzer Klotz mit einem Spalt
  haunted: {
    crests: [[[-1, 0], [-0.8, 0.36], [-0.62, 0.7], [-0.4, 0.8], [-0.24, 1], [-0.06, 0.94], [0.02, 0.66], [0.1, 0.9], [0.34, 0.86], [0.56, 0.56], [0.78, 0.3], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.04, marks: ["clefts", "clefts", "wood"], side: 0, hatch: 4,
  },
};
