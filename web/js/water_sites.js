/**
 * Wo das Wasser räumlich ist (water_sites.js). box: Ausschnitt der Karte, in dem Flüsse und Seen ein Bett mit Ufern haben,
 * deep: so tief liegt der Spiegel unter dem Land. pits: Umrisse von Gruben, in denen ein Körper mit `pit` steht, etwa ein
 * Wasserfall mit seiner Schlucht. Alles in Daten-Pixeln.
 */

/** Rauros: Kante am Südufer des Nen Hithoel von West nach Ost, dann der Rand der Schlucht im Osten nach Süden und im Westen zurück. */
export const RAUROS = {
  at: [4028, 1660], lip: [[4019.6, 1653.5], [4021.5, 1655.4], [4024.2, 1657.0], [4026.5, 1658.2], [4028.5, 1658.0], [4031.0, 1656.7], [4034.5, 1654.6], [4036.4, 1653.3]],
  east: [[4036.4, 1653.3], [4039.0, 1656.0], [4040.2, 1661.0], [4039.8, 1667.0], [4039.4, 1673.0], [4039.0, 1679.0], [4038.2, 1685.0], [4038.5, 1690.0], [4039.1, 1695.0]],
  west: [[4019.6, 1653.5], [4017.2, 1656.2], [4016.2, 1661.0], [4017.2, 1667.0], [4019.8, 1673.0], [4022.6, 1679.0], [4025.4, 1685.0], [4026.8, 1690.0], [4028.0, 1695.0]],
  fall: 8.2, // Fallhöhe
};
export const WATERS = [
  { name: "Nen Hithoel", box: [4000, 1534, 4062, 1708], deep: 0.5, pits: [[...RAUROS.lip, ...RAUROS.east.slice(1), ...[...RAUROS.west].reverse().slice(0, -1)]] },
];
