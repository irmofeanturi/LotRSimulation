/**
 * Eisenberge. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Eisenberge", shapes: [[4700, 880, 260, 170]], style: { form: "ore", slim: 1.12, tall: 0.72 },
    land: { rough: 0.85, facet: 0.95, grain: 1.35, snow: 0.95, meadow: 0.14, forest: 0.2, strata: 0.5, veins: 0.5, vein: ["ROOF_RD", "ROCK_M", 0.55], relief: 0.85 } },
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
  // Eisenberge: stumpfe, blockige Kuppen mit Rostfahnen
  ore: {
    crests: [
      [[-1, 0], [-0.8, 0.42], [-0.58, 0.7], [-0.32, 0.74], [-0.24, 0.95], [0.12, 1], [0.24, 0.78], [0.5, 0.72], [0.74, 0.38], [1, 0]],
      [[-1, 0], [-0.78, 0.32], [-0.62, 0.6], [-0.42, 0.62], [-0.3, 0.84], [0, 0.88], [0.1, 1], [0.4, 0.96], [0.56, 0.62], [0.8, 0.34], [1, 0]],
    ],
    jag: 0.015, zig: 0.04, marks: ["rust", "scree"], side: 0.5, hatch: 2,
  },
};
