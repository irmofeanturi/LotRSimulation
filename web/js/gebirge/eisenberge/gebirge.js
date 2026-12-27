/**
 * Eisenberge. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Eisenberge", shapes: [[4700, 880, 260, 170]], style: { form: "ore", slim: 1.12, tall: 0.72 },
    land: { rock: ["ROCK_M", "ROCK_L", 0.4], shade: ["ROCK_M", "ROCK_D", 0.35], grass: ["HILL_M", "HILL_D", 0.45], scree: ["HILL_M", "ROCK_D", 0.45], wood: ["PINE_M", "HILL_D", 0.3],
      rough: 1.05, facet: 1, grain: 0.7, snow: 1, meadow: 0.17, forest: 0.34, strata: 0.12, veins: 0.36, vein: ["ROOF_RD", "ROCK_M", 0.45], relief: 0.72 } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  // Westliche Vorberge zum Erebor hin: niedrige Rücken unter Gras, die Weiden der Zwerge
  { shapes: [[4440, 888, 48, 40]], land: { meadow: 0.2, forest: 0.18, veins: 0.16, rough: 0.75, grain: 0.7, facet: 0.8, strata: 0.1 } },
  // Quertal des Carnen: Kiefern an den Hängen, rostige Ränder
  { shapes: [[4552, 905, 30, 52]], land: { meadow: 0.16, forest: 0.4, veins: 0.42, vein: ["ROOF_R", "EARTH", 0.45] } },
  // Erzrevier in der Mitte: aufgerissen, rot, kaum Wald
  { shapes: [[4668, 888, 66, 44]], land: { veins: 0.68, vein: ["ROOF_RD", "ROOF_R", 0.35], forest: 0.08, meadow: 0.08, strata: 0.2, scree: ["ROOF_RD", "HILL_D", 0.6] } },
  // Nordhang: dunkler Bergwald bis weit hinauf, blauere Felsen
  { shapes: [[4600, 818, 90, 26], [4712, 822, 60, 24]], land: { rock: ["ROCK_M", "ROCK_L", 0.2], forest: 0.8, meadow: 0.2, veins: 0.12, wood: ["PINE_D", "PINE_M", 0.35] } },
  // Hochkamm im Osten: höchste Tafeln, graue Platten
  { shapes: [[4790, 935, 62, 34]], land: { rock: ["ROCK_M", "STONE_L", 0.4], strata: 0.22, relief: 0.92, snow: 1, veins: 0.26, meadow: 0.12, forest: 0.14 } },
  // Südostkette: alte Halden, vom Rost überzogen, warm wie das Haupt des Zuges
  { shapes: [[4858, 990, 60, 40]], land: { rock: ["ROCK_M", "ROOF_R", 0.24], shade: ["ROCK_M", "ROCK_D", 0.45], veins: 0.5, vein: ["ROOF_RD", "EARTH", 0.35], meadow: 0.12, forest: 0.22 } },
  // Ostrand: der Fels taucht unter die Steppe
  { shapes: [[4905, 885, 58, 52], [4950, 975, 46, 44]], land: { rock: ["ROCK_L", "SAND_D", 0.4], grass: ["HILL_M", "THATCH_D", 0.35], meadow: 0.24, forest: 0.02, rough: 0.7, grain: 0.8, facet: 0.7, veins: 0.14, strata: 0.1 } },
];

/** Berge mit eigenem Namen. */
export const HEROES = {};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. */
export const TERRAIN = [
  { kind: "grat", pts: [[4466, 874, 5.6], [4478, 874, 5.2], [4502, 861, 6.5], [4522, 853, 6], [4538, 858, 4.4], [4550, 848, 5], [4562, 851, 5.2], [4584, 853, 6.5], [4604, 866, 7], [4626, 875, 5.5], [4650, 885, 6], [4676, 888, 5], [4688, 900, 3.6], [4698, 897, 2.6]], w: 17 }, // Hauptkamm West
  { kind: "grat", pts: [[4698, 897, 2.6], [4718, 892, 5.5], [4738, 899, 5], [4757, 914, 5.5], [4778, 930, 5.5], [4800, 949, 5], [4822, 967, 5], [4846, 981, 5], [4866, 986, 4], [4888, 977, 5], [4912, 975, 4.5], [4936, 969, 3.5], [4958, 973, 2], [4978, 982, 0.5]], w: 17 }, // Hauptkamm Ost
  { kind: "grat", pts: [[4462, 874, 5.5], [4452, 878, 4]], w: 9 }, // Westende
  { kind: "grat", pts: [[4452, 878, 1.6], [4443, 888, 1]], w: 4.5 }, // Westende Auslauf
  { kind: "grat", pts: [[4642, 836, 2.5], [4655, 843, 4.5], [4672, 840, 5], [4690, 847, 5.5], [4712, 848, 5], [4730, 853, 4.5]], w: 12 }, // Nordkette Mitte
  { kind: "grat", pts: [[4730, 853, 1.8], [4744, 848, 3]], w: 6 }, // Nordkette Mitte Auslauf
  { kind: "grat", pts: [[4768, 838, 2], [4782, 842, 4], [4797, 837, 3]], w: 8 }, // Nordkette Ost
  { kind: "grat", pts: [[4797, 837, 1.2], [4808, 834, 1]], w: 4 }, // Nordkette Ost Auslauf
  { kind: "grat", pts: [[4738, 899, 4], [4752, 888, 4.5], [4776, 884, 4.5]], w: 10 }, // Nordsporn Ost
  { kind: "grat", pts: [[4776, 884, 1.8], [4793, 878, 2]], w: 5 }, // Nordsporn Ost Auslauf
  { kind: "grat", pts: [[4836, 868, 2], [4856, 858, 4.5], [4878, 862, 4.2], [4897, 866, 3.2], [4911, 856, 2.2]], w: 12 }, // Ostkette
  { kind: "grat", pts: [[4911, 856, 0.88], [4922, 838, 0.4]], w: 6 }, // Ostkette Auslauf
  { kind: "grat", pts: [[4866, 884, 1.5], [4887, 892, 3.6], [4899, 909, 3], [4914, 921, 1.6]], w: 10 }, // Ostkette Süd
  { kind: "grat", pts: [[4914, 921, 0.64], [4928, 934, 0.4]], w: 5 }, // Ostkette Süd Auslauf
  { kind: "grat", pts: [[4580, 902, 3], [4600, 916, 4], [4621, 926, 3], [4638, 936, 3.2]], w: 11 }, // Südkette West
  { kind: "grat", pts: [[4638, 936, 1.28], [4650, 944, 0.5]], w: 5.5 }, // Südkette West Auslauf
  { kind: "grat", pts: [[4590, 866, 5], [4596, 884, 4.5], [4612, 894, 4], [4632, 900, 4]], w: 10 }, // Südkette Mitte
  { kind: "grat", pts: [[4632, 900, 1.6], [4650, 908, 2]], w: 5 }, // Südkette Mitte Auslauf
  { kind: "grat", pts: [[4757, 914, 4.5], [4744, 930, 4.5], [4726, 942, 4], [4716, 951, 2.2]], w: 8 }, // Südkette Ost
  { kind: "grat", pts: [[4716, 951, 0.88], [4704, 957, 0.5]], w: 4 }, // Südkette Ost Auslauf
  { kind: "grat", pts: [[4778, 930, 4.5], [4776, 950, 4], [4784, 968, 4], [4777, 986, 2]], w: 9 }, // Südkette Ost 2
  { kind: "grat", pts: [[4777, 986, 0.8], [4770, 996, 0.5]], w: 4.5 }, // Südkette Ost 2 Auslauf
  { kind: "grat", pts: [[4822, 967, 4.5], [4816, 984, 4.5], [4798, 996, 4]], w: 10 }, // Südrand
  { kind: "grat", pts: [[4798, 996, 1.6], [4786, 1008, 1.5]], w: 5 }, // Südrand Auslauf
  { kind: "grat", pts: [[4846, 981, 4.5], [4848, 1000, 4], [4838, 1016, 2.6]], w: 8.5 }, // Südrand Ost
  { kind: "grat", pts: [[4838, 1016, 1.04], [4842, 1030, 0.5]], w: 4.2 }, // Südrand Ost Auslauf
  { kind: "grat", pts: [[4866, 986, 4], [4874, 1002, 3], [4868, 1016, 1.8]], w: 7.5 }, // Südrand Ost 2
  { kind: "grat", pts: [[4868, 1016, 0.72], [4872, 1026, 0.4]], w: 3.8 }, // Südrand Ost 2 Auslauf
  { kind: "grat", pts: [[4458, 873, 5], [4452, 890, 4], [4458, 902, 2.6]], w: 7 }, // W1
  { kind: "grat", pts: [[4458, 902, 1.04], [4456, 910, 0.6]], w: 3.5 }, // W1 Auslauf
  { kind: "grat", pts: [[4478, 874, 4.5], [4482, 892, 4], [4495, 900, 3.2], [4497, 914, 1.8]], w: 8 }, // W3
  { kind: "grat", pts: [[4497, 914, 0.72], [4506, 924, 0.4]], w: 4 }, // W3 Auslauf
  { kind: "grat", pts: [[4478, 874, 4], [4477, 858, 3.4]], w: 5 }, // W4
  { kind: "grat", pts: [[4477, 858, 1.36], [4479, 848, 1.4]], w: 2.5 }, // W4 Auslauf
  { kind: "grat", pts: [[4522, 853, 5], [4516, 838, 4], [4517, 826, 2.4]], w: 5.5 }, // W5
  { kind: "grat", pts: [[4517, 826, 0.96], [4511, 817, 0.4]], w: 2.8 }, // W5 Auslauf
  { kind: "grat", pts: [[4502, 861, 5], [4508, 878, 4.5], [4517, 894, 3.6], [4526, 912, 2.6], [4520, 930, 2.4]], w: 8 }, // W6
  { kind: "grat", pts: [[4520, 930, 0.96], [4528, 948, 0.4]], w: 4 }, // W6 Auslauf
  { kind: "grat", pts: [[4518, 888, 3.4], [4531, 893, 2.8]], w: 5 }, // W6a
  { kind: "grat", pts: [[4531, 893, 1.12], [4542, 901, 0.6]], w: 2.5 }, // W6a Auslauf
  { kind: "grat", pts: [[4525, 911, 2.6], [4537, 914, 2.2]], w: 4.5 }, // W6b
  { kind: "grat", pts: [[4537, 914, 0.88], [4546, 923, 0.4]], w: 2.2 }, // W6b Auslauf
  { kind: "grat", pts: [[4521, 931, 2.4], [4533, 936, 1.6]], w: 4.5 }, // W6c
  { kind: "grat", pts: [[4533, 936, 0.64], [4540, 944, 0.3]], w: 2.2 }, // W6c Auslauf
  { kind: "grat", pts: [[4577, 918, 3], [4568, 911, 2]], w: 4 }, // W12a
  { kind: "grat", pts: [[4568, 911, 0.8], [4562, 914, 0.4]], w: 2 }, // W12a Auslauf
  { kind: "grat", pts: [[4581, 934, 2.4], [4570, 938, 1.8]], w: 4.5 }, // W12b
  { kind: "grat", pts: [[4570, 938, 0.72], [4560, 936, 0.3]], w: 2.2 }, // W12b Auslauf
  { kind: "grat", pts: [[4533, 853, 4], [4532, 838, 3.4], [4530, 825, 1.6]], w: 5 }, // W7
  { kind: "grat", pts: [[4530, 825, 0.64], [4532, 819, 0.3]], w: 2.5 }, // W7 Auslauf
  { kind: "grat", pts: [[4562, 850, 4], [4562, 834, 3.5], [4566, 824, 1.6]], w: 4.5 }, // W8
  { kind: "grat", pts: [[4566, 824, 0.64], [4564, 818, 0.3]], w: 2.2 }, // W8 Auslauf
  { kind: "grat", pts: [[4551, 853, 3.8], [4552, 864, 1.6]], w: 4.5 }, // W9
  { kind: "grat", pts: [[4584, 853, 5], [4584, 868, 3.8]], w: 6 }, // W10
  { kind: "grat", pts: [[4584, 868, 1.52], [4574, 872, 1.2]], w: 3 }, // W10 Auslauf
  { kind: "grat", pts: [[4584, 853, 5], [4582, 840, 4]], w: 6 }, // W11
  { kind: "grat", pts: [[4582, 840, 1.6], [4586, 828, 2]], w: 3 }, // W11 Auslauf
  { kind: "grat", pts: [[4580, 902, 3], [4576, 920, 3], [4584, 940, 2]], w: 8 }, // W12
  { kind: "grat", pts: [[4584, 940, 0.8], [4582, 958, 0.4]], w: 4 }, // W12 Auslauf
  { kind: "grat", pts: [[4604, 866, 5], [4612, 853, 4.4], [4616, 839, 3]], w: 6 }, // M1
  { kind: "grat", pts: [[4616, 839, 1.2], [4620, 827, 0.8]], w: 3 }, // M1 Auslauf
  { kind: "grat", pts: [[4636, 880, 4], [4638, 868, 3.5]], w: 5 }, // M2
  { kind: "grat", pts: [[4638, 868, 1.4], [4636, 858, 1]], w: 2.5 }, // M2 Auslauf
  { kind: "grat", pts: [[4662, 887, 4.5], [4664, 872, 3]], w: 5 }, // M3
  { kind: "grat", pts: [[4664, 872, 1.2], [4662, 864, 1]], w: 2.5 }, // M3 Auslauf
  { kind: "grat", pts: [[4676, 887, 4.5], [4688, 874, 3.5]], w: 5.5 }, // M4
  { kind: "grat", pts: [[4688, 874, 1.4], [4700, 872, 2]], w: 2.8 }, // M4 Auslauf
  { kind: "grat", pts: [[4650, 885, 5], [4662, 900, 4.5], [4676, 908, 3.5], [4688, 918, 2]], w: 7.5 }, // M5
  { kind: "grat", pts: [[4688, 918, 0.8], [4690, 930, 0.4]], w: 3.8 }, // M5 Auslauf
  { kind: "grat", pts: [[4718, 892, 5], [4722, 908, 4.5]], w: 5.5 }, // M6
  { kind: "grat", pts: [[4722, 908, 1.8], [4716, 916, 2.5]], w: 2.8 }, // M6 Auslauf
  { kind: "grat", pts: [[4712, 848, 4.5], [4722, 832, 3.5], [4731, 826, 1.8]], w: 5.5 }, // M7
  { kind: "grat", pts: [[4731, 826, 0.72], [4735, 820, 0.4]], w: 2.8 }, // M7 Auslauf
  { kind: "grat", pts: [[4690, 846, 4.5], [4696, 828, 3], [4694, 812, 1.2]], w: 4.5 }, // M8
  { kind: "grat", pts: [[4694, 812, 0.48], [4697, 802, 0.3]], w: 2.2 }, // M8 Auslauf
  { kind: "grat", pts: [[4738, 899, 4.5], [4742, 914, 3.5]], w: 5.5 }, // M9
  { kind: "grat", pts: [[4742, 914, 1.4], [4736, 920, 1.5]], w: 2.8 }, // M9 Auslauf
  { kind: "grat", pts: [[4655, 843, 4], [4650, 824, 3]], w: 5.5 }, // M10
  { kind: "grat", pts: [[4650, 824, 1.2], [4657, 806, 0.5]], w: 2.8 }, // M10 Auslauf
  { kind: "grat", pts: [[4800, 949, 4.5], [4812, 936, 4], [4820, 920, 3.5], [4818, 904, 2]], w: 8 }, // O1
  { kind: "grat", pts: [[4818, 904, 0.8], [4822, 892, 0.4]], w: 4 }, // O1 Auslauf
  { kind: "grat", pts: [[4778, 930, 4.5], [4788, 914, 4], [4800, 902, 2.5]], w: 8 }, // O2
  { kind: "grat", pts: [[4800, 902, 1], [4806, 890, 0.4]], w: 4 }, // O2 Auslauf
  { kind: "grat", pts: [[4846, 981, 4.5], [4844, 966, 3.5], [4850, 950, 2]], w: 6 }, // O3
  { kind: "grat", pts: [[4850, 950, 0.8], [4850, 938, 0.4]], w: 3 }, // O3 Auslauf
  { kind: "grat", pts: [[4888, 977, 4.5], [4882, 962, 3.5], [4884, 950, 2]], w: 6 }, // O4
  { kind: "grat", pts: [[4884, 950, 0.8], [4874, 942, 0.4]], w: 3 }, // O4 Auslauf
  { kind: "grat", pts: [[4888, 977, 4.5], [4900, 992, 3.5], [4908, 1008, 2]], w: 8.5 }, // O5
  { kind: "grat", pts: [[4908, 1008, 0.8], [4904, 1024, 0.4]], w: 4.2 }, // O5 Auslauf
  { kind: "grat", pts: [[4912, 975, 4], [4928, 990, 3], [4934, 1004, 1.5]], w: 7 }, // O6
  { kind: "grat", pts: [[4934, 1004, 0.6], [4930, 1016, 0.3]], w: 3.5 }, // O6 Auslauf
  { kind: "grat", pts: [[4800, 949, 4.5], [4792, 964, 3.5]], w: 6 }, // O7
  { kind: "grat", pts: [[4792, 964, 1.4], [4796, 980, 1.5]], w: 3 }, // O7 Auslauf
  { kind: "tal", pts: [[4532, 866, 0.8], [4540, 872, 1.6], [4549, 878, 2.2], [4555, 890, 2.2], [4557, 904, 1.8], [4556, 920, 1.5], [4549, 934, 1.2], [4546, 946, 0.8], [4556, 958, 0.4]], w: 5.5 }, // Carnen
  { kind: "tal", pts: [[4527, 878, 1], [4538, 884, 1.4], [4552, 896, 1.8]], w: 3.5 }, // Carnen Quellarm
  { kind: "tal", pts: [[4571, 889, 1], [4564, 893, 1.2], [4556, 900, 1.6]], w: 3.5 }, // Carnen Ost
  { kind: "tal", pts: [[4705, 901, 1.5], [4709, 908, 2.5], [4706, 924, 2.5], [4700, 936, 2], [4688, 945, 1.2], [4672, 953, 0.4]], w: 5 }, // Südtal
  { kind: "tal", pts: [[4694, 894, 1.2], [4712, 880, 2.2], [4728, 874, 2.4], [4752, 867, 2.4], [4772, 867, 2.4], [4800, 861, 1.8], [4814, 850, 1]], w: 6 }, // Längstal
  { kind: "kar", at: [4612, 931], r: 13, h: 3.2 }, // Stern Süd
  { kind: "kar", at: [4704, 858], r: 7, h: 1.6 }, // Kar Nord
  { kind: "kar", at: [4792, 940], r: 7, h: 1.6 }, // Kar Ost
  { kind: "kar", at: [4858, 974], r: 7, h: 1.8 }, // Kar Südost
];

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
