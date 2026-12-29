/** Elbenhäfen: Graue Anfurten, Forlond, Harlond in Lindon, Elostirion, dazu Thranduils Hallen. Aufbau eines Eintrags: siehe index.js. */
const SHORE_PATH = [[4259.3, 916.2], [4260.2, 917.4], [4261.0, 918.7], [4261.6, 920.1], [4262.1, 921.6], [4262.4, 923.1], [4262.4, 924.6], [4262.0, 926.0], [4261.3, 927.0], [4260.5, 927.6]];
/**
 * Wege an Thranduils Hallen: Der Elbenpfad endet vor der Brücke, die gehört zum Körper. Ein Uferweg führt um den Ostfuß des
 * Hügels zum Steg am Wassertor, an ihn schließen die Fußpfade der Walddörfer an. Sonst liefen sie unter dem Hügel hindurch.
 */
export const pathsToHalls = (way) => (way.props.id === "mirkwood_elf_path"
  ? [{ ...way, pts: way.pts.filter(([x, y]) => !(x > 4248.8 && y < 926.6)) }, { ...way, n: 5, props: { ...way.props, id: "elvenking_shore", name: "" }, pts: SHORE_PATH }] : [way]);

/** Die Große Oststraße endet am Tor der Grauen Anfurten, dort übernimmt der Körper. Ihr Rest jenseits des Wassers fällt weg. */
export const roadToHavens = (way) => (way.props.id === "oststrasse" ? { ...way, pts: way.pts.filter(([x]) => x > 2753.4) } : way);
const LAWN = [["HILL_L", 0.88], ["EARTH", 0.94]]; // zusammen der gelbgrüne Ton der Wiese an der Mündung
/** Alle Teile der Grauen Anfurten stehen um denselben Punkt. */
const HAVENS = { load: () => import("../solid_greyhavens.js"), plainBelow: 9, reach: 20, row: 0.12, fray: 0, dust: [0, 0, 1] };

export default {
  "Elvenking's Halls": {
    // Hügel am Nordufer des Waldflusses, das Tor liegt am Ende des Elbenpfads. Name südlich des Flusses
    site: { at: [4253.4, 921.4], scale: 1, ring: 7, clear: 9, bare: 8, frame: [-6, -13, 14, 12, 3],
      finds: { "rhovanion-kellertor": { x: 4258.25, ground: 927.9, high: 0.3, solid: true } } },
    bodies: [
      { load: () => import("../solid_elvenking.js"), make: "buildElvenHill", plainBelow: 9, reach: 10, high: 5.2, // STONE, WALL und ROOF sind hier Laub und Tannen
        tones: { STONE: [["MIRK_M", 1.18], ["MIRK_D", 1.15]], ROCK: [["ROCK_M", 0.8], ["ROCK_D", 0.78]], ROOF: ["PINE_D", "MIRK_D"], WALL: ["MIRK_M", "MIRK_D"], GREEN: [["PINE_M", 0.75], ["PINE_M", 0.56]] }, row: 0.12, fray: 0.12, lawn: 0.5, round: 1, dust: [0, 0, 1],
        tint: { papier: [0.72, 0.88, 1.02], farbe: [1, 1, 1], nacht: [1, 1, 1] } },
      { load: () => import("../solid_elvenking.js"), make: "buildElvenking", plainBelow: 9, reach: 10.4, high: 3.2, // ROOF ist hier Holz
        tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.8], ["ROCK_D", 0.78]], ROOF: ["BARK_L", "BARK_D"] }, row: 0.12, fray: 0, dust: [0, 0, 1] },
    ],
  },
  "Grey Havens": {
    // Zu beiden Seiten der Mündung des Lhûn, südöstlich vom Punkt des Orts: Der liegt auf der Wiese, das Ufer erst 15 Pixel weiter. Name auf dem Wasser südlich der Molen
    site: { at: [2743.5, 1038], scale: 1, ring: 13.5, clear: 16, bare: 12, frame: [3, 5, 31, 33, 16], hit: [16, -9],
      finds: { "eriador-nah-cirdans-helling": { x: 2752.6, ground: 1033.3, high: 0.4, solid: true } } },
    bodies: [
      { ...HAVENS, make: "buildGreyHavens", high: 6, // WALL ist Pflaster und Kaimauer, dunkler als die Häuser
        tones: { STONE: [["WHITE", 0.92], ["STONE_L", 0.76]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROCK_M", 0.84], ["ROCK_D", 0.84]], WALL: [["WHITE_D", 0.88], ["STONE", 0.86]] } },
      { ...HAVENS, make: "buildHavenGround", high: 3, tones: { STONE: ["STONE_L", "STONE"], GREEN: LAWN }, lawn: 0.7, round: 1 },
      { ...HAVENS, make: "buildHavenTrees", high: 4, tones: { STONE: ["STONE_L", "STONE"], GREEN: [["MOSS", 0.86], ["LEAF_D", 0.96]] }, round: 1 },
      { ...HAVENS, make: "buildHavenShips", high: 4, // STONE ist der weiße Rumpf, WALL Segel und Helling, ROCK Holz
        tones: { STONE: ["WHITE", "STONE_L"], ROCK: ["BARK_L", "BARK_D"], ROOF: ["ROOF_B", "ROOF_BD"], WALL: ["WHITE_D", "STONE"] }, round: 1 },
      { ...HAVENS, make: "buildHavenLight", high: 4, tones: { STONE: [["WHITE", 0.72], ["WHITE", 1.25]] }, pale: { papier: 0, farbe: 0.1, nacht: 1 } },
    ],
  },
};
