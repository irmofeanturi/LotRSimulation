/**
 * Nebelgebirge (Hithaeglir) von Isengart bis vor den Gundabad. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Nebelgebirge Nord", shapes: [[3745, 980, 130, 200], [3740, 775, 85, 60]], style: { form: "horn", tall: 1.12 },
    land: { rough: 1.15, facet: 0.75, snow: 0.5, meadow: 0.16, forest: 0.6, relief: 1.1 } },
  { name: "Berge von Moria", shapes: [[3690, 1265, 120, 95]], style: { form: "tower", slim: 0.92, tall: 1.1 },
    land: { rough: 1.3, facet: 1, grain: 0.8, snow: 0.66, meadow: 0.1, strata: 0.35, relief: 1.2 } },
  { name: "Nebelgebirge Süd", shapes: [[3590, 1470, 130, 130]], style: { form: "alp", slim: 1.12, tall: 0.88 },
    land: { rough: 0.9, facet: 0.45, grain: 1.1, snow: 0.74, meadow: 0.3, forest: 0.8, relief: 0.95 } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [];

/** Berge mit eigenem Namen. */
export const HEROES = {
  mtn_caradhras: { form: "redhorn", slim: 1.04, tall: 1.06 },
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe relief_shape.js. */
export const TERRAIN = [];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Hohes, kaltes Hochgebirge: hohle Flanken, spitzes Horn, Gletscherzungen
  horn: {
    crests: [
      [[-1, 0], [-0.62, 0.18], [-0.38, 0.4], [-0.17, 0.72], [0, 1], [0.13, 0.74], [0.28, 0.5], [0.42, 0.48], [0.6, 0.2], [1, 0]],
      [[-1, 0], [-0.7, 0.2], [-0.52, 0.46], [-0.4, 0.42], [-0.2, 0.66], [0.04, 1], [0.2, 0.62], [0.42, 0.34], [0.7, 0.14], [1, 0]],
      [[-1, 0], [-0.6, 0.22], [-0.34, 0.56], [-0.2, 0.86], [-0.08, 0.7], [0.1, 1], [0.24, 0.66], [0.46, 0.34], [0.72, 0.16], [1, 0]],
    ],
    jag: 0.035, zig: 0.07, snow: { cap: 0.42, teeth: 0.13 }, marks: ["rockRibs", "glacier"], side: 0.4, hatch: 3,
  },
  // Berge über Moria: gewaltige Pfeiler mit senkrechten Klüften, Schnee nur auf den Absätzen
  tower: {
    crests: [
      [[-1, 0], [-0.8, 0.22], [-0.62, 0.3], [-0.54, 0.62], [-0.32, 0.7], [-0.22, 0.95], [0, 1], [0.15, 0.91], [0.24, 0.62], [0.46, 0.56], [0.56, 0.26], [0.8, 0.18], [1, 0]],
      [[-1, 0], [-0.76, 0.24], [-0.6, 0.52], [-0.4, 0.56], [-0.3, 0.8], [-0.1, 0.83], [-0.02, 1], [0.18, 0.96], [0.3, 0.6], [0.5, 0.34], [0.74, 0.28], [1, 0]],
      [[-1, 0], [-0.7, 0.2], [-0.52, 0.28], [-0.42, 0.74], [-0.24, 0.8], [-0.14, 0.56], [0.02, 0.62], [0.12, 0.98], [0.32, 1], [0.44, 0.5], [0.66, 0.4], [0.8, 0.16], [1, 0]],
    ],
    jag: 0.02, zig: 0.05, snow: { ledge: 0.1 }, marks: ["clefts", "scree"], side: 0.35, hatch: 2,
  },
  // Südliches Nebelgebirge: niedrige, wellige Kämme mit bewaldetem Fuß
  alp: {
    crests: [
      [[-1, 0], [-0.76, 0.4], [-0.56, 0.62], [-0.42, 0.56], [-0.16, 0.9], [0, 1], [0.16, 0.78], [0.36, 0.84], [0.6, 0.46], [0.82, 0.24], [1, 0]],
      [[-1, 0], [-0.78, 0.3], [-0.5, 0.7], [-0.3, 0.82], [-0.14, 0.7], [0.12, 0.96], [0.26, 1], [0.48, 0.66], [0.72, 0.4], [1, 0]],
    ],
    smooth: 1, zig: 0.04, meadow: 0.5, snow: { cap: 0.86, teeth: 0.05 }, marks: ["ribs", "wood", "wood"], side: 0.45, hatch: 1,
  },
  // Caradhras: ein einzelnes, grausames Horn, rot unter dem Schnee
  redhorn: {
    crests: [[[-1, 0], [-0.7, 0.24], [-0.5, 0.36], [-0.4, 0.58], [-0.2, 0.7], [-0.05, 0.96], [0.03, 1], [0.12, 0.78], [0.22, 0.52], [0.4, 0.44], [0.52, 0.22], [1, 0]]],
    mirror: false, jag: 0.025, lean: 0.12, zig: 0.06, snow: { cap: 0.62, teeth: 0.16 }, marks: ["clefts", "clefts", "rockRibs", "scree"], side: 0, hatch: 3,
  },
};
