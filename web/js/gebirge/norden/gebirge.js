/**
 * Angmar, Gundabad und Graue Berge (Ered Mithrin). Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Berge von Angmar", shapes: [[3590, 810, 120, 150], [3600, 700, 130, 60], [3455, 690, 150, 95]], style: { form: "claw", slim: 0.96, tall: 1.06, tones: "grim" },
    land: { rough: 1.35, facet: 0.9, snow: 0.72, meadow: 0.02, forest: 0, relief: 1.2, rock: ["ROCK_D", "ROCK_M", 0.4], shade: ["MORD_M", "ROCK_D", 0.4], scree: ["ASH", "ROCK_M", 0.4] } },
  { name: "Graue Berge", shapes: [[4130, 700, 340, 110], [3880, 750, 100, 60]], style: { form: "shatter", slim: 1.04, tall: 0.96 },
    land: { rough: 1.2, facet: 0.7, grain: 0.85, snow: 0.6, meadow: 0.06, forest: 0.1, veins: 0.35, vein: ["MORD_M", "ROCK_D", 0.5] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [];

/** Berge mit eigenem Namen. */
export const HEROES = {
  mtn_gundabad: { form: "crown", slim: 1.06, tall: 1.04, tones: "grim" },
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe relief_shape.js. */
export const TERRAIN = [];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Angmar: gekrümmte Klauen aus dunklem Fels
  claw: {
    crests: [
      [[-1, 0], [-0.6, 0.2], [-0.42, 0.28], [-0.32, 0.6], [-0.2, 0.34], [-0.06, 0.7], [0.06, 1], [0.16, 0.6], [0.3, 0.34], [0.42, 0.52], [0.52, 0.22], [1, 0]],
      [[-1, 0], [-0.54, 0.2], [-0.3, 0.44], [-0.14, 0.82], [-0.08, 1], [0.04, 0.6], [0.16, 0.42], [0.28, 0.74], [0.38, 0.36], [0.66, 0.16], [1, 0]],
    ],
    jag: 0.02, lean: -0.42, zig: 0.05, snow: { couloir: 3 }, marks: ["clefts"], side: 0.3, hatch: 4,
  },
  // Von Drachen verheert: zerborstener Kamm, Schutthalden, Brandspuren
  shatter: {
    crests: [
      [[-1, 0], [-0.74, 0.36], [-0.64, 0.32], [-0.52, 0.66], [-0.42, 0.48], [-0.28, 0.86], [-0.2, 0.66], [-0.04, 1], [0.03, 0.7], [0.18, 0.8], [0.28, 0.46], [0.44, 0.58], [0.56, 0.26], [1, 0]],
      [[-1, 0], [-0.7, 0.3], [-0.56, 0.58], [-0.48, 0.44], [-0.32, 0.62], [-0.24, 0.5], [-0.02, 0.74], [0.12, 1], [0.18, 0.72], [0.3, 0.88], [0.38, 0.5], [0.6, 0.42], [0.72, 0.2], [1, 0]],
    ],
    jag: 0.05, lean: 0.12, zig: 0.08, snow: { ledge: 0.06 }, marks: ["scree", "scree", "burn", "clefts"], side: 0.3, hatch: 2,
  },
  // Gundabad: drei Zinken wie eine zerbrochene Krone
  crown: {
    crests: [[[-1, 0], [-0.72, 0.3], [-0.54, 0.44], [-0.44, 0.84], [-0.3, 0.5], [-0.14, 0.62], [0, 1], [0.14, 0.6], [0.3, 0.48], [0.46, 0.78], [0.56, 0.36], [0.76, 0.24], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.05, snow: { couloir: 5 }, marks: ["clefts", "clefts", "scree"], side: 0, hatch: 4,
  },
};
