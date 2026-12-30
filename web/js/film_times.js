/**
 * Wann die Reisenden wo sind, damit Figuren, Heere und Filmszenen (film_scenes.js) zusammenpassen.
 *
 * Die Wegdaten folgen Tolkiens Kalender, die Filme erzählen vieles früher oder später. Hier stehen nur die Unterschiede, die
 * Daten selbst bleiben unverändert.
 * knots: [Tag in den Daten, Tag auf der Karte], dazwischen gleichmäßig, davor und danach unverändert. Zweimal derselbe Tag in
 * den Daten heißt: Hier wird gewartet.
 * rides: { cut: [von, bis], way: [[Tag, x, y], …] } ersetzt danach auf der Karte alle Punkte dieser Zeit.
 */

/** Das letzte Leuchtfeuer brennt (siehe CHAIN_MINUTES in overlay_fx.js). Erst dann bricht Rohan auf. */
export const MUSTER = 170.82;

/** Verteilt die Punkte einer Straße nach ihrer Länge auf die Zeit von..bis: [[Tag, x, y], …] für rides. */
function ride(from, to, road) {
  const s = [0];
  for (let i = 1; i < road.length; i++) s.push(s[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
  return road.map(([x, y], i) => [from + ((to - from) * s[i]) / s[s.length - 1], x, y]);
}
// Dammstraße von Osgiliath durch den Rammas zum Tor der Stadt, und die Straße durch Ithilien nach Osgiliath
const TO_FIELD = [[4131.9, 1879.3], [4126.3, 1880.1], [4121.6, 1883], [4117.6, 1888.1], [4112.5, 1891.8], [4110, 1892.6]];
const TO_CITY = [...TO_FIELD, [4107.7, 1893], [4103.4, 1892.5], [4101.9, 1889.5]];
const ITHILIEN = [[4168.3, 1801], [4170.9, 1808.9], [4170.6, 1820.1], [4173.2, 1831], [4174.4, 1842.2], [4178, 1853.1], [4172.4, 1863.1], [4163.7, 1869.9], [4152.5, 1872.3], [4147.6, 1875], [4143, 1878.4], [4131.9, 1879.3]];
const back = (road) => [...road].reverse();

// Helms Klamm bis nach der Schlacht, Wiedersehen in Isengart, Siegesfeier in Edoras
const VICTORY = [[164, 165.2], [165, 167.6], [165, 168], [166.5, 168.3]];
const TO_DUNHARROW = [[169.2, MUSTER], [169.6, 171.5]];
const ROHAN = [...VICTORY, ...TO_DUNHARROW, [169.9, 172.4], [170, 172.45], [174.66, 173.66], [174.999, 174.999]];
// Bei Sonnenaufgang über das Westfold in den Talgrund vor dem Klammwall, dann zum Tor der Hornburg
const DAWN = { cut: [163.79, 164.31], way: [[163.9, 3626, 1657], [164.08, 3588, 1656], [164.3, 3567, 1656]] };
// Fangorn – Edoras: östlich um den Burgberg von Helms Klamm herum durch das Westfold zur Rohanstraße. from: Aufbruch, days: Dauer
const WESTFOLD = [[3628, 1549], [3630.5, 1572], [3629, 1594], [3624, 1614], [3622, 1636], [3618.5, 1658], [3617, 1677]];
const fromFangorn = (from, days) => ({ cut: [from + days * 0.073, from + days * 0.717], way: ride(from + days * 0.074, from + days * 0.716, WESTFOLD) });
const PELENNOR = { cut: [173.67, 174.998], way: [[173.72, 4111, 1848], [174.15, 4118, 1873], [174.74, 4118, 1873]] };
// Der Marsch zum Schwarzen Tor endet zur Schlachtszene, das Heer steht auf dem Hügel, bis der Ring vergeht
const TO_GATE = [[178, 178], [185, 181.6]];
// Nach dem Fall des Rings: Cormallen, dann rechtzeitig zur Krönungsszene in Minas Tirith
const CROWNING = [[185, 185], [186, 186], [220, 204.2], [222, 205.8], [222, 222]];
const GATE = { cut: [181.61, 185.02], way: [[181.8, 4200, 1684], [185.02, 4200, 1684]] };
// Frodo und Gollum: Schwarzes Tor, Ithilien, Henneth Annûn, als Gefangene nach Osgiliath, dann zum Scheideweg
const SOUTHWARD = [[156, 156], [159.5, 159.5], [163, 160.75], [165, 161.2], [165, 161.5], [167, 162.95], [167, 163.65]];
const CAPTIVE = {
  cut: [163.66, 167.19],
  way: [...ride(163.71, 163.9, ITHILIEN), ...ride(165.1, 166.2, back(ITHILIEN.slice(7)))],
};
// Das Heer verlässt Minas Morgul, nimmt Osgiliath und hält es, bis die Belagerung beginnt
const MORGUL = [[170, 170], [171.99, 170.5], [171.99, 171.85], [172.84, 172.55], [175, 175]];

// Umwege, wo die gerade Linie über einen Berg oder durch Wasser ginge. Anfang und Ende liegen auf dem Weg in den Daten.
const detour = (from, to, road) => ({ cut: [from, to], way: ride(from, to, road) });
const AMON_HEN = [[4018, 1649], [4014.7, 1643.7], [4010, 1641.7], [4003, 1635.7], [3996, 1633.3], [3986, 1632.2], [3974.7, 1627.7]]; // nördlich am Berg vorbei
const WOLD = [[3886, 1598], [3874, 1595], [3864, 1589], [3856, 1587.5], [3846, 1590.5], [3833, 1588.5], [3825.5, 1584.5]];
const EAVES = [[3716.5, 1528], [3700, 1529], [3680, 1527], [3664, 1523], [3650, 1516], [3638.7, 1514.2]]; // am Saum von Fangorn
const NAN_CURUNIR = [[3528.9, 1534.3], [3531, 1552], [3540, 1564], [3549, 1570.7], [3558, 1572], [3575, 1571], [3592.9, 1572.8]]; // aus dem Tal hinaus, dann nach Osten
const LAKESIDE = [[3644.9, 1309.9], [3641.6, 1311.4], [3638.5, 1310.9], [3635, 1310.4], [3631, 1310.7], [3628, 1310.3], [3626, 1309.8]]; // zwischen Fels und See zum Westtor

/** Weg des Westheers, wie Aragorn ihn reitet: zum Schwarzen Tor, nach Cormallen, zur Krönung. Für alle, die mitziehen, sonst hinken sie hinterher. */
const WITH_HOST = {
  cut: [178, 222],
  way: [
    [178, 4106.1, 1882.9], [178.02, 4102, 1883], [178.05, 4101.9, 1890], [178.07, 4103.4, 1892.5], [178.1, 4109.1, 1892.8], [178.14, 4116.6, 1889.1], [178.18, 4121.3, 1882.8],
    [178.24, 4125.1, 1880.6], [178.46, 4143, 1878.4], [178.57, 4151.2, 1872.8], [178.78, 4167.4, 1868], [178.95, 4177.7, 1854.6], [179.14, 4173.1, 1838.2], [179.4, 4170.4, 1818.7],
    [179.48, 4171.6, 1811.5], [179.64, 4167.5, 1797.8], [179.74, 4168.4, 1790.9], [179.95, 4165.3, 1776.1], [180.03, 4165.6, 1767.2], [180.18, 4159.9, 1754.5], [180.52, 4155.3, 1730.8],
    [180.76, 4162.6, 1712.3], [180.87, 4167.4, 1705.7], [181.12, 4183.9, 1692.2], [181.25, 4194.1, 1691.3], [181.36, 4202.4, 1693.5], [181.6, 4206, 1693], [181.8, 4200, 1684],
    [185.02, 4200, 1684], [185.11, 4202.4, 1693.5], [185.17, 4194.1, 1691.3], [185.23, 4183.9, 1692.2], [185.36, 4167.4, 1705.7], [185.49, 4157.8, 1722.5], [185.55, 4155.2, 1732.2],
    [185.7, 4159.4, 1753.2], [185.79, 4165.6, 1767.2], [185.83, 4165.3, 1776.1], [185.9, 4168.3, 1792.3], [185.93, 4167.5, 1797.8], [186, 4152, 1801],
    [204.2, 4152, 1801], [204.33, 4141.8, 1801.5], [204.51, 4128.6, 1806.7], [204.96, 4133.5, 1842.5], [205.29, 4133.3, 1869.5], [205.38, 4131, 1876], [205.61, 4118, 1881.3], [205.8, 4106.1, 1882.9], [222, 4106.1, 1882.9],
  ],
};

const TIMES = {
  "The Fellowship": { knots: [[6, 6], [13, 12.4], [13, 18.6], [27, 27], [29, 29], [112, 112]], rides: [detour(111.697, 111.99, LAKESIDE)] }, // Rast und Überfall auf der Wetterspitze
  "Frodo & Sam": { knots: [...SOUTHWARD, [169.69, 167.2], [171.16, 171.05], [172, 172], [180, 180], [185, 183.1], [185, 188.3], [186, 189.8], ...CROWNING.slice(2)], rides: [CAPTIVE] },
  gollum: { knots: [...SOUTHWARD, [169.84, 167.2], [171.27, 171.1], [172, 172], [180.5, 180.3], [185, 183.15], [185, 185]], rides: [CAPTIVE] },
  "Aragorn, Legolas & Gimli": {
    knots: [[156, 156], [159, 159.4], [159, 159.7], [161, 160.5], [161, 160.87], [162, 161.6], [162, 162.93], [163, 163.5], ...VICTORY, ...TO_DUNHARROW,
      [169.9, 172.26], [170.5, 172.66], [173, 172.82], [173.2, 173.2], [174.77, 174.44], [174.999, 174.999], ...TO_GATE, ...CROWNING],
    rides: [detour(156, 156.851, AMON_HEN), detour(160.203, 160.448, EAVES), fromFangorn(160.87, 0.73), { cut: [174.45, 174.998], way: [[174.45, 4103, 1902], [174.48, 4110, 1898.5], [174.5, 4112, 1894], [174.7, 4125, 1884], [174.78, 4125, 1884]] }, GATE],
  },
  Pippin: { knots: [[156, 156], [161, 161], [161.82, 163.5], [161.82, 163.97], [163, 164.3], [165, 168], [166.5, 168.3], [166.5, 169], [169, 169.38], [169.96, 169.96], ...TO_GATE, ...CROWNING], rides: [detour(156, 156.341, AMON_HEN), detour(157, 157.651, WOLD), detour(158.469, 158.911, EAVES), GATE] },
  uruk_hai: { knots: [[149, 149]], rides: [detour(149, 150.011, NAN_CURUNIR), detour(153.69, 154.041, [[3851.8, 1599.8], [3857, 1607.5], [3866, 1609], [3876.6, 1606.6]]),
    detour(155.4, 155.93, back(AMON_HEN).slice(0, -1)), detour(156.06, 156.33, AMON_HEN.slice(1)), detour(157, 157.651, WOLD)] },
  Merry: { knots: [[165, 165], ...VICTORY.slice(2), ...ROHAN.slice(VICTORY.length)], rides: [PELENNOR, WITH_HOST] }, // im Film reitet Merry mit zum Schwarzen Tor
  "Gandalf the White": {
    knots: [[161, 161], [161, 161.01], [162, 161.6], [162, 162.93], [163, 163.4], [163.98, 163.98], ...VICTORY, [166.5, 169], [169, 169.38], [169.96, 169.96], ...TO_GATE, ...CROWNING],
    rides: [fromFangorn(161.01, 0.59), DAWN, GATE],
  },
  theoden_eowyn: { knots: [[162, 162], [162, 162.93], [163, 163.35], ...ROHAN], rides: [PELENNOR] },
  eomer: {
    knots: [[157, 157], [159, 159.4], [159, 159.7], [163, 163], [163.98, 163.98], ...ROHAN],
    rides: [DAWN, PELENNOR, WITH_HOST],
  },
  faramir: { // Henneth Annûn, Osgiliath, Rückzug, der Ritt aus der Stadt und verwundet zurück
    knots: [[156, 156], [167, 163.2], [168, 163.65], [168.71, 163.85], [174, 174]],
    rides: [{
      cut: [163.86, 173.99],
      way: [[163.92, 4131.9, 1879.3], ...ride(165.3, 165.9, TO_FIELD), ...ride(169.2, 169.9, back(TO_FIELD)), ...ride(170.94, 171, TO_CITY),
        ...ride(171.5, 171.75, back(TO_CITY).slice(0, -1)), ...ride(171.8, 172.1, TO_CITY.slice(1))],
    }],
  },
  morgul_host: { knots: MORGUL },
  witch_king: { knots: MORGUL },
  black_riders: { knots: [...MORGUL, [184, 181.4], [185, 182.2], [185, 185]] },
  corsair_fleet: { knots: [[173.2, 173.2], [174.77, 174.44]], rides: [{ cut: [174.45, 176], way: [[174.45, 4103, 1902], [174.48, 4110, 1898.5], [175, 4110, 1898.5]] }] },
};

/** kfs: [Tag, x, y] nach Tagen sortiert. */
export function atFilmPace(key, kfs) {
  const plan = TIMES[key];
  if (!plan || kfs.length < 2) return kfs;
  const { knots, rides = [] } = plan, first = knots[0][0], last = knots[knots.length - 1][0];
  const place = (d) => {
    const i = kfs.findIndex((k) => k[0] >= d);
    if (i <= 0) return i === 0 && kfs[0][0] === d ? kfs[0].slice(1) : null;
    const [a, ax, ay] = kfs[i - 1], [b, bx, by] = kfs[i], t = (d - a) / Math.max(1e-6, b - a);
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  };
  let out = kfs.filter(([d]) => d < first || d > last);
  for (const [d, x, y] of kfs) {
    if (d < first || d > last || knots.some((k) => k[0] === d)) continue;
    const i = knots.findIndex((k) => k[0] > d), [a, a2] = knots[i - 1], [b, b2] = knots[i];
    out.push([a2 + ((d - a) / (b - a)) * (b2 - a2), x, y]);
  }
  for (const [d, day] of knots) {
    const p = place(d);
    if (p) out.push([day, ...p]);
  }
  for (const { cut, way } of rides) out = [...out.filter(([d]) => d < cut[0] || d > cut[1]), ...way];
  return out.sort((p, q) => p[0] - q[0]);
}
