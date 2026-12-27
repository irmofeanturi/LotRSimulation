/**
 * Blaue Berge (Ered Luin). Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Blaue Berge", shapes: [[2610, 760, 190, 260], [2650, 1190, 200, 220]], style: { form: "old", slim: 1.22, tall: 0.86 },
    land: { rough: 0.7, facet: 0.15, grain: 1.25, meadow: 0.34, forest: 0.6, snow: 0.86, relief: 0.8 } },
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
  // Uralt und abgetragen: lange, weiche Rücken mit Rinnen vom Kamm ins Tal
  old: {
    crests: [
      [[-1, 0], [-0.74, 0.3], [-0.46, 0.62], [-0.2, 0.8], [0.02, 0.84], [0.2, 1], [0.38, 0.92], [0.58, 0.6], [0.8, 0.28], [1, 0]],
      [[-1, 0], [-0.8, 0.36], [-0.6, 0.68], [-0.42, 0.78], [-0.1, 0.74], [0.16, 0.94], [0.32, 1], [0.52, 0.78], [0.76, 0.34], [1, 0]],
      [[-1, 0], [-0.7, 0.42], [-0.4, 0.86], [-0.18, 1], [0.08, 0.9], [0.3, 0.68], [0.52, 0.62], [0.78, 0.3], [1, 0]],
    ],
    smooth: 2, zig: 0.02, meadow: 0.42, snow: { couloir: 4 }, marks: ["ribs", "wood"], side: 0.3, hatch: 0,
  },
};
