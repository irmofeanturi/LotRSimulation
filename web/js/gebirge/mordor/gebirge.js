/**
 * Schattengebirge und Aschengebirge (Ephel Dúath, Ered Lithui). Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Aschengebirge", shapes: [[4500, 1670, 440, 105]], style: { form: "burnt", slim: 1.24, tall: 0.98, tones: "ash" },
    land: { rough: 1.25, facet: 0.7, snow: 1, meadow: 0, forest: 0, rock: ["ASH", "STONE", 0.25], shade: ["MORD_M", "ASH", 0.4], scree: ["ASH", "MORD_M", 0.35], relief: 1.05 } },
  { name: "Schattengebirge", shapes: [[4235, 1980, 120, 420]], style: { form: "blade", tall: 1.06, tones: "mordor" },
    land: { rough: 1.4, facet: 1, grain: 0.85, snow: 1, meadow: 0, forest: 0, rock: ["MORD_M", "ASH", 0.5], shade: ["MORD_D", "MORD_M", 0.4], scree: ["MORD_M", "ASH", 0.3], relief: 1.3 } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [];

/** Berge mit eigenem Namen. */
export const HEROES = {};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe relief_shape.js. */
export const TERRAIN = [];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Aschengebirge: breite, ausgebrannte Rücken mit schartigem Grat über Aschehalden
  burnt: {
    crests: [
      [[-1, 0], [-0.86, 0.2], [-0.74, 0.26], [-0.6, 0.52], [-0.52, 0.48], [-0.34, 0.8], [-0.26, 0.68], [-0.06, 1], [0.04, 0.82], [0.14, 0.86], [0.3, 0.56], [0.42, 0.6], [0.56, 0.32], [0.76, 0.22], [1, 0]],
      [[-1, 0], [-0.8, 0.3], [-0.7, 0.28], [-0.52, 0.62], [-0.4, 0.56], [-0.24, 0.74], [-0.12, 0.66], [0.12, 1], [0.2, 0.88], [0.32, 0.84], [0.42, 0.58], [0.56, 0.5], [0.66, 0.3], [0.84, 0.18], [1, 0]],
      [[-1, 0], [-0.82, 0.16], [-0.66, 0.44], [-0.54, 0.4], [-0.38, 0.92], [-0.3, 0.8], [-0.2, 0.84], [-0.06, 0.6], [0.1, 0.66], [0.26, 1], [0.36, 0.76], [0.52, 0.54], [0.66, 0.5], [0.8, 0.22], [1, 0]],
      [[-1, 0], [-0.76, 0.34], [-0.62, 0.38], [-0.44, 0.58], [-0.3, 0.5], [-0.08, 0.86], [0.02, 1], [0.12, 0.72], [0.28, 0.7], [0.44, 0.42], [0.6, 0.46], [0.74, 0.24], [1, 0]],
    ],
    jag: 0.035, zig: 0.08, marks: ["ash", "scree", "burn", "clefts"], side: 0.4, hatch: 5,
  },
  // Schattengebirge: eine Wand aus schwarzen Klingen, selten ein Riss mit Glut
  blade: {
    crests: [
      [[-1, 0], [-0.78, 0.5], [-0.7, 0.42], [-0.46, 0.82], [-0.38, 0.62], [-0.08, 1], [0.02, 0.68], [0.22, 0.88], [0.32, 0.5], [0.58, 0.62], [0.68, 0.3], [1, 0]],
      [[-1, 0], [-0.7, 0.36], [-0.58, 0.72], [-0.48, 0.52], [-0.24, 0.8], [-0.16, 0.66], [0.1, 1], [0.18, 0.6], [0.44, 0.74], [0.54, 0.36], [0.76, 0.28], [1, 0]],
    ],
    jag: 0.03, lean: 0.08, zig: 0.06, marks: ["clefts", "clefts", "ember"], side: 0.35, hatch: 3,
  },
};
