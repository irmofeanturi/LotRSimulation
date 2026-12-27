/**
 * Alle übrigen Gebirge: Erebor, Düsterwald, Emyn Muil, Orocarni, der Süden, der Norden und der Rand der Karte. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Emyn Muil", shapes: [[4075, 1590, 95, 130]], style: { form: "cuesta", slim: 1.14, tall: 0.7 },
    land: { rough: 1.1, facet: 1, grain: 0.7, snow: 1, meadow: 0.2, forest: 0.05, strata: 0.7, relief: 0.8 } },
  { name: "Berge des Düsterwalds", shapes: [[4180, 1060, 190, 75]], style: { form: "wooded", slim: 1.16, tall: 0.84, tones: "grim" },
    land: { rough: 0.8, facet: 0.3, snow: 1, meadow: 0.5, forest: 1, wood: ["MIRK_M", "MIRK_D", 0.4], relief: 0.9 } },
  { name: "Orocarni", shapes: [[5880, 1300, 520, 700], [5700, 2600, 620, 640], [6300, 1450, 330, 300], [6500, 1960, 260, 420]], style: { form: "wall", slim: 1.16, tall: 0.96 },
    land: { rough: 1.2, facet: 0.9, grain: 1.2, snow: 0.8, meadow: 0.06, forest: 0.1, strata: 0.6, relief: 1.1 } },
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
  // Emyn Muil: gekippte Platten, vorn Abbruch, hinten lange Schräge. Die Schichten laufen mit der Platte
  cuesta: {
    crests: [
      [[-1, 0], [-0.9, 0.42], [-0.8, 0.6], [-0.12, 0.3], [-0.06, 0.78], [0.04, 1], [0.86, 0.3], [1, 0]],
      [[-1, 0], [-0.88, 0.66], [-0.74, 1], [-0.1, 0.56], [0, 0.72], [0.1, 0.8], [0.84, 0.24], [1, 0]],
      [[-1, 0], [-0.9, 0.5], [-0.46, 0.26], [-0.4, 0.74], [-0.28, 0.98], [0.3, 0.56], [0.36, 0.7], [0.88, 0.22], [1, 0]],
    ],
    mirror: false, jag: 0.02, zig: 0.03, marks: ["dip", "clefts"], side: 0.25, hatch: 0,
  },
  // Kuppen zwischen den Klippen der Emyn Muil: rund geschliffener Fels, Gras bis zur halben Höhe
  tor: {
    crests: [
      [[-1, 0], [-0.94, 0.4], [-0.76, 0.74], [-0.42, 0.95], [-0.04, 1], [0.36, 0.95], [0.7, 0.74], [0.92, 0.4], [1, 0]],
      [[-1, 0], [-0.92, 0.46], [-0.66, 0.86], [-0.3, 1], [0.06, 0.92], [0.4, 0.8], [0.72, 0.62], [0.92, 0.32], [1, 0]],
      [[-1, 0], [-0.93, 0.34], [-0.72, 0.62], [-0.44, 0.7], [-0.14, 0.92], [0.2, 1], [0.56, 0.86], [0.86, 0.48], [1, 0]],
    ],
    smooth: 2, zig: 0.02, meadow: 0.5, marks: ["ribs", "scree"], side: 0, hatch: 0,
  },
  // Orocarni und die Berge des Südens: breite rote Wände mit schrägem Haupt und senkrechten Rippen
  wall: {
    crests: [
      [[-1, 0], [-0.8, 0.2], [-0.62, 0.36], [-0.54, 0.66], [-0.34, 0.76], [-0.24, 0.72], [-0.08, 1], [0.12, 0.88], [0.24, 0.6], [0.44, 0.66], [0.6, 0.34], [0.8, 0.18], [1, 0]],
      [[-1, 0], [-0.76, 0.24], [-0.58, 0.5], [-0.44, 0.56], [-0.3, 0.92], [-0.12, 1], [0.1, 0.8], [0.3, 0.74], [0.42, 0.42], [0.66, 0.3], [1, 0]],
      [[-1, 0], [-0.74, 0.18], [-0.52, 0.58], [-0.36, 0.7], [-0.22, 0.46], [-0.06, 0.56], [0.08, 0.92], [0.22, 1], [0.44, 0.56], [0.7, 0.26], [1, 0]],
    ],
    jag: 0.03, zig: 0.05, snow: { ledge: 0.05 }, marks: ["flutes", "scree"], side: 0.25, hatch: 0,
  },
  // Berge des Düsterwalds: dunkle Buckel, bis fast oben bewaldet
  wooded: {
    crests: [
      [[-1, 0], [-0.74, 0.42], [-0.44, 0.78], [-0.14, 1], [0.1, 0.92], [0.34, 0.7], [0.62, 0.52], [0.84, 0.24], [1, 0]],
      [[-1, 0], [-0.8, 0.3], [-0.52, 0.64], [-0.3, 0.66], [0, 0.92], [0.2, 1], [0.5, 0.72], [0.8, 0.32], [1, 0]],
    ],
    smooth: 2, zig: 0.03, meadow: 0.62, marks: ["ribs", "wood", "wood", "wood"], woodTo: 0.74, side: 0.4, hatch: 1,
  },
  // Der Einsame Berg: ein ebenmäßiger Gipfel mit weiten Flanken
  lone: {
    crests: [[[-1, 0], [-0.68, 0.2], [-0.44, 0.46], [-0.21, 0.8], [0, 1], [0.17, 0.83], [0.42, 0.47], [0.66, 0.22], [1, 0]]],
    mirror: false, jag: 0.02, zig: 0.05, snow: { cap: 0.66, teeth: 0.1 }, marks: ["rockRibs", "ribs"], side: 0, hatch: 3,
  },
  // Vorberge am Fuß des Erebor
  spur: {
    crests: [[[-1, 0], [-0.6, 0.4], [-0.3, 0.7], [0, 1], [0.24, 0.72], [0.5, 0.5], [0.76, 0.2], [1, 0]]],
    jag: 0.03, zig: 0.05, marks: ["ribs"], side: 0, hatch: 1,
  },
};
