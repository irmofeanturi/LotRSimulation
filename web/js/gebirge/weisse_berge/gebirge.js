/**
 * Weißes Gebirge (Ered Nimrais) mit Dwimorberg und Leuchtfeuer-Bergen. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Weißes Gebirge", shapes: [[3790, 1820, 360, 105], [3420, 1800, 110, 80], [3560, 1725, 175, 120]], style: { form: "chalk", slim: 1.06, tall: 1.06 },
    land: { rough: 0.85, facet: 0.8, grain: 1.2, snow: 0.7, meadow: 0.27, forest: 0.45, relief: 0.54, strata: 0.12, rock: ["ROCK_L", "SNOW_S", 0.3], shade: ["ROCK_M", "ROCK_D", 0.35], scree: ["ROCK_L", "HILL_L", 0.4] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  // Andrast: alter, vom Seewind geschliffener Kamm, dürres Gras, kein Schnee
  { shapes: [[3185, 1850, 52, 62], [3125, 1935, 56, 58], [3095, 2030, 62, 70], [3040, 2110, 84, 56]],
    land: { rock: ["ROCK_M", "STONE", 0.4], shade: ["ROCK_D", "ROCK_M", 0.4], grass: ["HILL_M", "THATCH", 0.22], snow: 1, meadow: 0.3, forest: 0.14, facet: 0.35, grain: 0.8, relief: 0.6, strata: 0.3 } },
  // Westarm: bleiche Kalkwände, oben kahl, Schnee nur auf den höchsten Stücken
  { shapes: [[3330, 1775, 125, 44], [3440, 1772, 70, 44]],
    land: { rock: ["ROCK_L", "STONE_L", 0.5], snow: 0.8, meadow: 0.24, strata: 0.34, facet: 0.7, relief: 0.62 } },
  // Pinnath Gelin und die Hügel von Anfalas: grüne Rücken, kein Fels
  { shapes: [[3400, 1910, 105, 62], [3330, 1985, 90, 60], [3500, 1965, 85, 50], [3250, 1965, 60, 50], [3230, 2080, 50, 50]],
    land: { grass: ["HILL_L", "GRASS", 0.35], snow: 1, meadow: 0.9, forest: 0.16, relief: 0.34, rough: 0.3, facet: 0, strata: 0, grain: 1.3 } },
  // Täler und Seitenkämme nach Süden: Lamedon, Lebennin, Lossarnach. Matten und Bergwald bis weit hinauf
  { shapes: [[3700, 1862, 70, 62], [3800, 1872, 70, 50], [3900, 1896, 80, 56], [4000, 1902, 70, 50], [4066, 1912, 44, 34]],
    land: { grass: ["HILL_M", "GRASS_L", 0.4], wood: ["PINE_M", "LEAF_D", 0.4], snow: 0.94, meadow: 0.44, forest: 0.62, relief: 0.48, rough: 0.7, facet: 0.6 } },
  // Hochlagen um Thrihyrne und Starkhorn: das Dach des Gebirges, kantig und weiß
  { shapes: [[3570, 1722, 78, 58], [3625, 1748, 44, 30]],
    land: { rock: ["ROCK_L", "WHITE_D", 0.4], snow: 0.66, meadow: 0.22, facet: 1, grain: 1.4, relief: 0.64, rough: 1 } },
  // Vorberge der Leuchtfeuer über Anórien: erdiger Fels, Matten, dunkler Bergwald, kein Schnee
  { shapes: [[3860, 1772, 56, 22], [3930, 1784, 52, 24], [4000, 1804, 48, 26], [4056, 1832, 36, 22]],
    land: { rock: ["ROCK_M", "ROCK_L", 0.45], shade: ["ROCK_D", "ROCK_M", 0.4], grass: ["HILL_M", "HILL_L", 0.4], snow: 1, meadow: 0.42, forest: 0.72, relief: 0.6, facet: 0.55, grain: 1 } },
  // Steinkarrental: der vergessene Weg der Druedain liegt in Wiesen und Kiefern, nicht im Schnee
  { shapes: [[4036, 1842, 34, 15]],
    land: { grass: ["HILL_M", "GRASS_L", 0.35], wood: ["PINE_M", "PINE_D", 0.3], snow: 1, meadow: 0.6, forest: 0.7, relief: 0.42, rough: 0.5, facet: 0.3 } },
  // Mindolluin: der blaue Berg über der Weißen Stadt mit Schnee auf dem Haupt
  { shapes: [[4072, 1872, 30, 24]],
    land: { rock: ["ROCK_L", "ROOF_B", 0.14], shade: ["ROCK_D", "ROOF_BD", 0.3], snow: 0.64, facet: 1, relief: 0.62 } },
  // Dwimorberg: das dunkle Herz, schwarzer Fels, auf dem kein Schnee bleibt
  { shapes: [[3674, 1760, 32, 24], [3698, 1752, 16, 12]],
    land: { rock: ["ROCK_D", "MORD_M", 0.6], shade: ["MORD_M", "MORD_D", 0.55], grass: ["HILL_D", "MOSS", 0.2], wood: ["MIRK_D", "PINE_D", 0.4], scree: ["ROCK_D", "ROCK_M", 0.3], snow: 1, meadow: 0.12, forest: 0.6, facet: 1, grain: 1.5, relief: 0.8, rough: 1.2 } },
];

/** Berge mit eigenem Namen. */
export const HEROES = {
  mtn_crag_0: { form: "haunted", tones: "grim", hide: true }, // Dwimorberg: steht als Gelände da, siehe TERRAIN, das Dunkle Tor an seinem Fuß
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. */
export const TERRAIN = [
  // Benannte Gipfel mit fester Höhe
  { kind: "spitze", at: [4082, 1881], r: 25, h: 23 }, { kind: "spitze", at: [4064, 1880], r: 16, h: 14 }, // Mindolluin über Minas Tirith
  { kind: "spitze", at: [3708, 1868], r: 12, h: 14 }, { kind: "spitze", at: [3738, 1868], r: 12, h: 12 }, // Sattel von Tarlangs Hals
  { kind: "spitze", at: [3573, 1649], r: 17, h: 21 }, { kind: "spitze", at: [3560, 1650], r: 13, h: 14 }, { kind: "spitze", at: [3586, 1649], r: 13, h: 15 }, // über Helms Klamm
  // Hauptkamm: eine Linie von der Lücke hinter Andrast bis über Minas Tirith, mit Knick am Dach des Gebirges
  { kind: "grat", w: 15, pts: [[3238, 1776, 5.6], [3266, 1766, 11.2], [3300, 1776, 12.6], [3338, 1772, 11.2], [3372, 1778, 14], [3408, 1764, 15.4], [3448, 1766, 12.6], [3488, 1757, 16.8], [3520, 1744, 18.2]] },
  { kind: "grat", w: 15, pts: [[3520, 1744, 18.2], [3547, 1729, 21], [3575, 1739, 18.2], [3602, 1741, 19.6], [3626, 1753, 18.2], [3650, 1756, 12.6]] },
  { kind: "grat", w: 15, pts: [[3690, 1762, 12.6], [3716, 1764, 16.8], [3744, 1773, 12.6], [3770, 1777, 16.8], [3798, 1789, 14], [3826, 1795, 18.2], [3852, 1801, 15.4], [3882, 1808, 18.2], [3908, 1813, 14], [3936, 1819, 18.2], [3962, 1823, 15.4], [3988, 1832, 18.2], [4006, 1845, 15.4], [4030, 1856, 16.8], [4054, 1862, 15.4], [4076, 1870, 19.6], [4092, 1872, 9.8]] },
  // Seitengrate nach Norden
  { kind: "grat", w: 10, pts: [[3547, 1729, 13.2], [3538, 1709, 11], [3544, 1692, 9.9], [3556, 1677, 9.9]] },
  { kind: "grat", w: 8, pts: [[3520, 1744, 11], [3508, 1722, 7.7], [3512, 1700, 6.6], [3500, 1680, 3.3]] },
  { kind: "grat", w: 8, pts: [[3602, 1741, 12.1], [3611, 1720, 8.8], [3627, 1706, 5.5], [3636, 1695, 2.2]] },
  { kind: "grat", w: 7, pts: [[3448, 1766, 8.8], [3462, 1740, 6.6], [3470, 1719, 2.2]] },
  { kind: "grat", w: 7, pts: [[3300, 1776, 7.7], [3290, 1757, 5.5], [3268, 1740, 3.3]] },
  { kind: "grat", w: 7, pts: [[3372, 1778, 7.7], [3384, 1757, 5.5], [3380, 1738, 2.2]] },
  { kind: "grat", w: 9, pts: [[3716, 1764, 11], [3708, 1744, 9.9], [3700, 1726, 8.8], [3704, 1710, 3.3]] },
  { kind: "grat", w: 8, pts: [[3744, 1773, 8.8], [3752, 1752, 6.6], [3748, 1732, 3.3]] },
  { kind: "grat", w: 7, pts: [[3798, 1789, 8.8], [3790, 1769, 5.5], [3776, 1752, 2.2]] },
  // Seitengrate nach Süden, dazwischen die Flusstäler
  { kind: "grat", w: 9, pts: [[3408, 1764, 9.6], [3398, 1784, 7.2], [3376, 1800, 3.6]] },
  { kind: "grat", w: 11, pts: [[3488, 1757, 12], [3483, 1784, 12], [3469, 1808, 10.8], [3460, 1832, 9.6], [3432, 1856, 7.2], [3408, 1874, 3.6]] },
  { kind: "grat", w: 10, pts: [[3520, 1744, 12], [3526, 1772, 10.8], [3526, 1798, 8.4], [3532, 1818, 3.6]] },
  { kind: "grat", w: 11, pts: [[3575, 1739, 13.2], [3571, 1766, 12], [3578, 1790, 9.6], [3574, 1814, 7.2], [3584, 1832, 2.4]] },
  { kind: "grat", w: 9, pts: [[3626, 1753, 12], [3622, 1772, 9.6], [3628, 1788, 6], [3620, 1803, 2.4]] },
  { kind: "grat", w: 9, pts: [[3716, 1764, 10.8], [3709, 1788, 9.6], [3700, 1808, 6]] },
  { kind: "grat", w: 11, pts: [[3706, 1840, 4.8], [3690, 1852, 12], [3684, 1872, 12], [3672, 1890, 8.4], [3676, 1912, 3.6]] },
  { kind: "grat", w: 10, pts: [[3826, 1795, 13.2], [3820, 1820, 12], [3822, 1842, 9.6], [3812, 1858, 3.6]] },
  { kind: "grat", w: 7, pts: [[3770, 1777, 10.8], [3778, 1800, 8.4], [3790, 1816, 3.6]] },
  { kind: "grat", w: 12, pts: [[3882, 1808, 13.2], [3884, 1836, 12], [3872, 1862, 13.2], [3866, 1888, 12], [3858, 1914, 8.4], [3846, 1936, 3.6]] },
  { kind: "grat", w: 11, pts: [[3936, 1819, 13.2], [3930, 1844, 12], [3941, 1870, 10.8], [3944, 1894, 8.4], [3934, 1918, 6], [3930, 1942, 1.2]] },
  { kind: "grat", w: 9, pts: [[3988, 1832, 13.2], [3998, 1858, 10.8], [4004, 1880, 9.6], [4002, 1904, 6], [4008, 1926, 2.4]] },
  { kind: "grat", w: 9, pts: [[4030, 1856, 12], [4030, 1878, 10.8], [4036, 1896, 8.4], [4036, 1920, 4.8], [4044, 1940, 1.2]] },
  { kind: "grat", w: 7, pts: [[4076, 1870, 13.2], [4080, 1886, 8.4], [4082, 1899, 3.6]] },
  // Benannte Berge
  { kind: "gipfel", at: [3547, 1677], r: 11, h: 9 }, { kind: "gipfel", at: [3558, 1674], r: 12, h: 12 }, { kind: "gipfel", at: [3570, 1678], r: 10, h: 9 }, // Thrihyrne
  { kind: "gipfel", at: [3638, 1750], r: 19, h: 12 }, // Starkhorn am Talschluss
  { kind: "gipfel", at: [3702, 1724], r: 16, h: 9 }, // Irensaga
  { kind: "gipfel", at: [3674, 1755], r: 26, h: 14 }, // Dwimorberg
  { kind: "gipfel", at: [4076, 1868], r: 24, h: 10 }, // Mindolluin
  // Leuchtfeuer-Berge: Vorberge, die mit einem Rücken am Hauptkamm hängen
  { kind: "gipfel", at: [3847, 1778], r: 24, h: 13 }, { kind: "grat", w: 8, pts: [[3847, 1778, 9], [3843, 1789, 8], [3852, 1801, 9]] },
  { kind: "gipfel", at: [3884, 1785], r: 20, h: 11 }, { kind: "grat", w: 7, pts: [[3884, 1785, 8], [3888, 1796, 7], [3882, 1808, 9]] },
  { kind: "gipfel", at: [3914, 1794], r: 22, h: 13 }, { kind: "grat", w: 7, pts: [[3924, 1776, 3], [3914, 1794, 9], [3908, 1813, 9]] },
  { kind: "gipfel", at: [3964, 1804], r: 21, h: 11 }, { kind: "grat", w: 8, pts: [[3954, 1790, 4], [3964, 1804, 8], [3962, 1823, 9]] },
  { kind: "gipfel", at: [4007, 1810], r: 21, h: 12 }, { kind: "grat", w: 7, pts: [[4022, 1804, 3], [4007, 1810, 8], [3996, 1812, 4]] },
  { kind: "gipfel", at: [4040, 1831], r: 18, h: 13 }, { kind: "grat", w: 7, pts: [[4020, 1828, 4], [4040, 1830, 8], [4054, 1828, 6], [4064, 1834, 2]] },
  { kind: "gipfel", at: [4071, 1845], r: 14, h: 10 },
  // Täler
  { kind: "tal", w: 6, pts: [[3654, 1742, 6], [3654, 1733, 8], [3664, 1720, 7], [3666, 1704, 6], [3668, 1690, 2]] }, // Hargtal
  { kind: "tal", w: 7, pts: [[3996, 1812, 4], [4006, 1828, 9], [4014, 1842, 12], [4032, 1843, 12], [4056, 1843, 11], [4074, 1852, 7], [4100, 1848, 3]] }, // Steinkarrental
  { kind: "tal", w: 9, pts: [[3690, 1769, 5], [3664, 1781, 8], [3647, 1794, 8], [3626, 1818, 6], [3608, 1818, 3]] }, // Schwarzgrund
  { kind: "tal", w: 6, pts: [[3635, 1762, 4], [3641, 1776, 6], [3647, 1794, 5]] },
  { kind: "tal", w: 7, pts: [[3756, 1800, 5], [3760, 1822, 7], [3757, 1838, 6]] }, // Ciril
  { kind: "tal", w: 7, pts: [[3862, 1851, 6], [3835, 1862, 8], [3820, 1880, 7], [3800, 1896, 4]] }, // Ringló
  { kind: "tal", w: 7, pts: [[3904, 1846, 5], [3911, 1874, 8], [3917, 1890, 8], [3913, 1916, 6], [3892, 1946, 3]] }, // Gilrain
  { kind: "tal", w: 6, pts: [[3974, 1850, 5], [3977, 1874, 8], [3984, 1893, 7], [3994, 1932, 4]] }, // Celos
  { kind: "tal", w: 6, pts: [[4018, 1880, 6], [4019, 1908, 6], [4022, 1938, 3]] }, // Sirith
  { kind: "tal", w: 7, pts: [[4054, 1882, 5], [4060, 1902, 7], [4066, 1922, 5], [4070, 1946, 2]] }, // Erui
  { kind: "tal", w: 5, pts: [[3578, 1690, 5], [3594, 1678, 6], [3595, 1662, 3]] },
  // Andrast: eigener Kamm, durch eine Lücke vom Hauptzug getrennt
  { kind: "tal", w: 8, pts: [[3218, 1772, 4], [3226, 1796, 6], [3232, 1824, 4]] },
  { kind: "grat", w: 12, pts: [[3210, 1808, 5.8], [3196, 1824, 13], [3186, 1846, 13], [3170, 1872, 13], [3152, 1895, 14.5], [3134, 1922, 11.6], [3124, 1948, 8.7], [3102, 1972, 13], [3086, 2002, 13], [3088, 2036, 11.6], [3100, 2068, 14.5], [3076, 2090, 11.6], [3048, 2108, 8.7], [3012, 2134, 4.3]] },
  { kind: "grat", w: 7, pts: [[3152, 1895, 11.6], [3128, 1890, 8.7], [3100, 1884, 2.9]] },
  { kind: "grat", w: 7, pts: [[3100, 2068, 11.6], [3122, 2090, 8.7], [3134, 2118, 4.3]] },
  { kind: "grat", w: 7, pts: [[3186, 1846, 10.2], [3164, 1846, 7.2], [3146, 1838, 2.9]] },
];

/** Zum Feuer führt ein ausgetretener Steig mit Kehren, am Fuß liegen Sturzblöcke. */
function beaconPath({ sink, sub, at, any, TONE, ribbon }) {
  const [px, foot] = at(0, 0), side = any(0, 1) < 0.5 ? -1 : 1, py = foot - 26; // py: Gipfel, siehe buildBeaconPeak in hires_art.js
  const P = (list, j) => list.map(([x, y]) => [px + (x + any(-j, j)) * side, py + y + any(-j, j)]);
  const steig = P([[-13, 25], [-8.4, 23.4], [-10.2, 21], [-5.4, 19.2], [-6.8, 16.6], [-2.8, 14.6], [-4, 12], [-1.2, 9.8], [-2.2, 7.6], [-0.6, 5.8]], 0.3);
  const bend = steig.flatMap(([x, y], i) => { const n = steig[i + 1]; return n ? [[x, y], [x + (n[0] - x) * 0.3, y + (n[1] - y) * 0.12], [x + (n[0] - x) * 0.72, y + (n[1] - y) * 0.62]] : [[x, y]]; });
  sink.add(sub + 1, TONE.HATCH, ribbon(bend.map(([x, y]) => [x + 0.08, y + 0.2]), 0.5, 0.2)); sink.add(sub + 2, TONE.SAND, ribbon(bend, 0.36, 0.14));
  for (let i = 0; i < 11; i++) { // Blöcke, nach außen kleiner
    const u = any(-1, 1), r = any(0.3, 0.85) * (1.2 - Math.abs(u) * 0.7), [[x, y]] = P([[u * 15, 20 + any(0, 6)]], 0);
    sink.add(sub + 3, TONE.ROCK_D, [[x - r, y], [x - r * 0.6, y - r * 0.8], [x + r * 0.4, y - r], [x + r, y - r * 0.2], [x + r * 0.7, y + r * 0.35], [x - r * 0.6, y + r * 0.3]]);
    sink.add(sub + 4, TONE.ROCK_L, [[x - r * 0.85, y - r * 0.05], [x - r * 0.5, y - r * 0.7], [x + r * 0.3, y - r * 0.85], [x + r * 0.1, y - r * 0.1]]);
  }
}

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Felsen hinter Edoras, Helms Klamm und Minas Tirith: Stücke einer Kette mit Schulter, Scharte und Nebengipfel, der Fuß läuft flach aus
  chalk: {
    crests: [
      [[-1, 0], [-0.8, 0.08], [-0.62, 0.3], [-0.5, 0.34], [-0.38, 0.58], [-0.27, 0.62], [-0.1, 0.93], [0, 1], [0.1, 0.84], [0.2, 0.82], [0.36, 0.5], [0.48, 0.47], [0.66, 0.2], [0.82, 0.07], [1, 0]],
      [[-1, 0], [-0.76, 0.12], [-0.6, 0.38], [-0.46, 0.66], [-0.36, 0.7], [-0.26, 0.6], [-0.08, 0.88], [0.04, 1], [0.12, 0.95], [0.28, 0.6], [0.4, 0.58], [0.58, 0.28], [0.8, 0.08], [1, 0]],
      [[-1, 0], [-0.82, 0.07], [-0.56, 0.36], [-0.34, 0.6], [-0.2, 0.9], [-0.1, 1], [0.02, 0.86], [0.14, 0.7], [0.26, 0.78], [0.36, 0.74], [0.54, 0.4], [0.7, 0.16], [0.84, 0.06], [1, 0]],
    ],
    jag: 0.025, zig: 0.05, meadow: 0.16, snow: { cap: 0.62, teeth: 0.2 }, marks: ["ribs", "rockRibs", "scree"], side: 0.3, hatch: 2,
  },
  // Leuchtfeuer von Gondor: Den Berg macht das Gelände (TERRAIN). Gezeichnet ist die Felskuppe unter dem Holzstoß, ihr Fuß läuft als Schutt aus
  beacon: {
    crests: [
      [[-1, 0], [-0.8, 0.04], [-0.6, 0.13], [-0.47, 0.3], [-0.42, 0.48], [-0.33, 0.55], [-0.29, 0.76], [-0.2, 0.86], [-0.12, 1], [0.12, 0.98], [0.2, 0.84], [0.25, 0.62], [0.36, 0.52], [0.41, 0.33], [0.56, 0.16], [0.78, 0.05], [1, 0]],
      [[-1, 0], [-0.76, 0.06], [-0.55, 0.2], [-0.5, 0.36], [-0.36, 0.44], [-0.31, 0.68], [-0.22, 0.75], [-0.14, 0.97], [0.1, 1], [0.19, 0.9], [0.23, 0.72], [0.34, 0.66], [0.39, 0.42], [0.52, 0.3], [0.62, 0.12], [0.8, 0.04], [1, 0]],
    ],
    jag: 0.015, zig: 0.05, meadow: 0.2, marks: ["clefts", "scree", "wood", beaconPath], side: 0, hatch: 2, woodTo: 0.16,
  },
  // Bewaldete Vorhügel neben dem Leuchtfeuer-Berg: grüner Rücken, oben bricht Fels durch, der Fuß verliert sich im Gelände
  shoulder: {
    crests: [
      [[-1, 0], [-0.82, 0.1], [-0.62, 0.34], [-0.42, 0.62], [-0.24, 0.86], [-0.06, 1], [0.1, 0.94], [0.28, 0.76], [0.46, 0.56], [0.64, 0.28], [0.82, 0.09], [1, 0]],
      [[-1, 0], [-0.8, 0.14], [-0.58, 0.44], [-0.4, 0.58], [-0.2, 0.78], [0, 0.96], [0.12, 1], [0.3, 0.84], [0.48, 0.5], [0.68, 0.24], [0.84, 0.08], [1, 0]],
    ],
    smooth: 2, zig: 0.04, meadow: 1.02, marks: ["wood", "wood", "scree"], side: 0, hatch: 1, woodTo: 0.6,
  },
  // Dwimorberg: ein schwarzer Klotz mit einem Spalt. Nur zu sehen, wenn das Gelände fehlt
  haunted: {
    crests: [[[-1, 0], [-0.8, 0.36], [-0.62, 0.7], [-0.4, 0.8], [-0.24, 1], [-0.06, 0.94], [0.02, 0.66], [0.1, 0.9], [0.34, 0.86], [0.56, 0.56], [0.78, 0.3], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.04, marks: ["clefts", "clefts", "wood"], side: 0, hatch: 4,
  },
};
