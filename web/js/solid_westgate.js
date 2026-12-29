/**
 * Das Westtor von Moria als Körper (solid_westgate.js): eine geglättete Stelle in der Felswand, darin die Umrisse der Türen
 * Durins, zu beiden Seiten eine alte Stechpalme, davor der schmale Uferstreifen. Die Linien sind bei Tag kaum zu sehen, nachts
 * schimmern sie. Nach dem Angriff aus dem Wasser sind die Türen zerschlagen, Blöcke und die entwurzelten Bäume versperren den
 * Eingang (buildWestGateBroken). Eigener Körper im wahren Maßstab: Felswand und dunkler See (buildGateCliff).
 * Maße in Daten-Pixeln um den Ort aus orte/wahrzeichen.js.
 *
 * Stoffe am Tor: ROOF glatter Fels, STONE Linien aus Ithildin, ROCK Rinde, GREEN Stechpalme. An der Wand: ROOF Wasser, WALL Blöcke.
 */

import { EDGE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, dice, frameAt } from "./solid_parts.js";
import { boulder, cliffWall, rounded } from "./solid_slope.js";
import { SITES } from "./solid_sites.js";

const FACE = Math.PI / 2 + 0.12; // schaut nach Süden auf den See, eine Spur nach Westen
const DOOR = { x: 0.1, y: -1.5, z: 4.75 }, WIDE = 2.7, HIGH = 3.7; // Türen: Mitte am Fuß, Breite, Höhe des Bogens
const S = 1.3; // so viel größer als der Fels ringsum ist das Tor gebaut, sonst ginge es unter dem Berg verloren
const SMOOTH = STUFF.ROOF, SILVER = STUFF.STONE, BARK = STUFF.ROCK;

const arc = (w, h, n) => [[-w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2]; }), [w / 2, 0]];
/** Linie auf der Wand, ein schmales Band vor der Fläche. */
function trace(b, at, v, pts, wide, stuff = SILVER) {
  for (let i = 1; i < pts.length; i++) {
    const [[x0, z0], [x1, z1]] = [pts[i - 1], pts[i]], l = Math.hypot(x1 - x0, z1 - z0) || 1, ox = (-(z1 - z0) / l) * wide / 2, oz = ((x1 - x0) / l) * wide / 2;
    b.quad(at(x0 - ox, v, z0 - oz), at(x1 - ox, v, z1 - oz), at(x1 + ox, v, z1 + oz), at(x0 + ox, v, z0 + oz), stuff, EDGE.NONE);
  }
}

/** Geglättete Wand: ein flacher Schild mit gebrochenem Rand, der nach hinten im Fels verschwindet. hole: Türöffnung als Loch. */
function slab(b, at, plain, hole) {
  const rim = [[-2.9, -0.7], [-2.75, 1.2], [-2.95, 2.5], [-2.5, 3.9], [-1.7, 4.9], [-0.5, 5.25], [0.7, 5.05], [1.8, 4.75], [2.6, 3.7], [2.85, 2.3], [2.7, 1.0], [2.95, -0.7]], from = b.data.length;
  const inner = hole ? arc(WIDE, HIGH, 9).map(([u, z]) => [u, z]) : null;
  if (!inner) for (let i = 1; i + 1 < rim.length; i++) { const [p, q, r] = [rim[0], rim[i], rim[i + 1]].map(([u, z]) => at(u, 0, z)); b.quad(p, q, r, lerp3(p, r, 0.01), SMOOTH, EDGE.NONE); }
  else for (let i = 0; i + 1 < rim.length; i++) b.quad(at(inner[i][0], 0, inner[i][1]), at(inner[i + 1][0], 0, inner[i + 1][1]), at(rim[i + 1][0], 0, rim[i + 1][1]), at(rim[i][0], 0, rim[i][1]), SMOOTH, EDGE.NONE);
  if (plain) rounded(b, from);
  for (let i = 0; i + 1 < rim.length; i++) { const [p, q] = [rim[i], rim[i + 1]], k = 1.22; b.quad(at(p[0], 0, p[1]), at(q[0], 0, q[1]), at(q[0] * k, -1.8, q[1] * 1.1), at(p[0] * k, -1.8, p[1] * 1.1), SMOOTH, EDGE.NONE); }
}

/** Säulen, Doppelbogen, Hammer und Amboss, sieben Sterne, Krone, der Stern Feanors und die beiden Bäume. */
function signs(b, at, plain) {
  const v = 0.03, fine = 0.045;
  if (plain) { // heller Bogen mit dunklem Spalt, das bleibt auch klein lesbar
    const door = arc(WIDE * 1.1, HIGH * 1.1, 8);
    for (let i = 1; i + 1 < door.length; i++) { const [p, q, r] = [door[0], door[i], door[i + 1]].map(([u, z]) => at(u, v, z)); b.quad(p, q, r, lerp3(p, r, 0.01), SILVER, EDGE.NONE); }
    trace(b, at, v * 2, arc(WIDE * 0.72, HIGH * 0.86, 8), 0.2, STUFF.DARK); trace(b, at, v * 2, [[0, 0], [0, HIGH * 0.8]], 0.2, STUFF.DARK);
    return;
  }
  trace(b, at, v, arc(WIDE, HIGH, 16), 0.075);
  trace(b, at, v, arc(WIDE - 0.42, HIGH - 0.21, 14), fine);
  trace(b, at, v, [[0, 0], [0, 1.0]], fine * 0.8, STUFF.DARK); trace(b, at, v, [[0, 1.1], [0, 1.55]], fine * 0.8, STUFF.DARK); // Spalt zwischen den Flügeln
  for (const s of [-1, 1]) { // Baum mit eingerollten Ästen
    const x = s * 0.68; trace(b, at, v, [[x, 0.08], [x + s * 0.03, 0.9], [x, 2.05]], 0.07);
    for (const [z, r, h] of [[0.75, 0.3, 0.32], [1.15, 0.36, 0.36], [1.55, 0.32, 0.34], [1.92, 0.22, 0.3]]) for (const q of [-1, 1]) trace(b, at, v, [[x, z], [x + q * r * 0.6, z + h * 0.3], [x + q * r, z + h * 0.75], [x + q * r * 0.75, z + h], [x + q * r * 0.5, z + h * 0.8]], fine * 0.85);
  }
  const star = (x, z, r, n, w) => { for (let k = 0; k < n; k++) { const a = Math.PI / 2 + (k / n) * TAU; trace(b, at, v, [[x, z], [x + Math.cos(a) * r, z + Math.sin(a) * r]], w); } };
  star(0, 1.75, 0.3, 8, 0.05);
  trace(b, at, v, [[-0.22, 2.42], [0.22, 2.42]], 0.09); trace(b, at, v, [[0, 2.42], [0, 2.7]], 0.08); trace(b, at, v, [[-0.17, 2.74], [0.17, 2.74]], 0.12); // Amboss und Hammer
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.2 + 0.6 * (k / 6)); star(Math.cos(a) * 0.62, 2.55 + Math.sin(a) * 0.5, 0.075, 4, 0.04); }
}

/** Stechpalme: dichter, dunkler Kegel aus Laubballen über kurzem Stamm, Wurzeln über den Stein. fallen: Richtung, in der sie liegt. */
function holly(b, at, [u, v], high, rng, plain, fallen) {
  const lay = fallen === undefined ? (x, y, z) => at(u + x, v + y, z) : (x, y, z) => at(u + Math.cos(fallen) * z - Math.sin(fallen) * x, v + Math.sin(fallen) * z + Math.cos(fallen) * x, Math.max(0, y * 0.75 + 0.42)); // umgestürzt: Höhe wird Länge
  const tube = (r, z, n = 6) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return lay(Math.cos(a) * r, Math.sin(a) * r, z); });
  b.loft([tube(high * 0.075, -0.4), tube(high * 0.05, high * 0.12), tube(high * 0.035, high * 0.55)], { stuff: BARK, edge: EDGE.NONE });
  const from = b.data.length, n = plain ? 6 : 8, puff = (x, y, z, r) => { const cut = (k, h) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, j = 0.82 + rng() * 0.36; return lay(x + Math.cos(a) * r * k * j, y + Math.sin(a) * r * k * j, z + h * r); }); b.loft([cut(0.3, -0.75), cut(0.95, -0.35), cut(1, 0.15), cut(0.62, 0.68), cut(0.08, 0.95)], { stuff: STUFF.GREEN, edge: EDGE.NONE }); };
  const tiers = plain ? [[0.42, 0.3], [0.72, 0.2]] : [[0.3, 0.2, 5, 0.17], [0.52, 0.18, 4, 0.13], [0.72, 0.15, 3, 0.08], [0.88, 0.11, 1, 0]];
  for (const [z, r, count = 1, out = 0] of tiers) for (let k = 0; k < count; k++) { const a = (k / count) * TAU + z * 9; puff(Math.cos(a) * out * high, Math.sin(a) * out * high, z * high + (rng() - 0.5) * 0.1 * high, r * high * (0.9 + rng() * 0.2)); }
  rounded(b, from, 0.2);
  if (plain) return;
  for (let k = 0; k < 6; k++) { // Wurzeln, am liegenden Baum stehen sie als Teller in der Luft
    const a = (k / 6) * TAU + rng() * 0.6, l = high * (0.14 + rng() * 0.1), p = (q, h, w) => [-1, 1].map((s) => (fallen === undefined ? lay(Math.cos(a + s * w) * q, Math.sin(a + s * w) * q, h) : lay(Math.cos(a + s * w) * q, Math.sin(a + s * w) * q, h - 0.45)));
    const [r0, r1] = p(high * 0.05, 0.16, 0.6), [s0, s1] = p(l, -0.02, 0.12); b.quad(s0, s1, r1, r0, BARK, EDGE.NONE);
  }
}

const from = (z) => { const at = frameAt([DOOR.x, DOOR.y, z], FACE); return (u, v, h) => at(u * S, v * S, h * S); };
/** In der Ferne: Fels, Bogen und zwei Bäume, der Fels reicht bis zum Boden, damit nichts über dem Berg schwebt. */
function farGate(b, open) {
  const at = from(2.4), rng = dice(33), mass = (k, z) => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; return at(Math.cos(a) * 3.6 * k * (0.9 + rng() * 0.2), -1.9 + Math.sin(a) * 1.85 * k, z); });
  b.loft([mass(0.95, -1.9), mass(0.88, 1.5), mass(0.76, 3.7), mass(0.42, 5.1)], { stuff: SMOOTH, edge: EDGE.NONE }).cap(mass(0.38, 5.15), SMOOTH);
  slab(b, at, true, open);
  if (open) hollow(b, at); else signs(b, at, true);
  if (open) { boulder(b, at(-0.4, 0.2, 0), 0.8 * S, rng, SMOOTH); boulder(b, at(0.7, 0.3, 0), 0.65 * S, rng, SMOOTH); } else for (const s of [-1, 1]) holly(b, at, [s * 2.55, 0.5], 3.3, rng, true);
}
/** Dunkle Öffnung hinter dem Bogen. */
function hollow(b, at) {
  const mouth = arc(WIDE, HIGH, 9), back = mouth.map(([u, z]) => at(u * 0.94, -0.06, z * 0.97));
  for (let i = 0; i + 1 < mouth.length; i++) b.quad(at(mouth[i][0], 0, mouth[i][1]), at(mouth[i + 1][0], 0, mouth[i + 1][1]), back[i + 1], back[i], STUFF.DARK, EDGE.NONE);
  for (let i = 1; i + 1 < back.length; i++) b.quad(back[0], back[i], back[i + 1], lerp3(back[0], back[i + 1], 0.01), STUFF.DARK, EDGE.NONE);
}

/** Das Tor, wie die Gefährten es fanden: geschlossen, die Stechpalmen aufrecht. */
export function buildWestGate(plain = false) {
  const b = new Solid(), rng = dice(1697);
  if (plain) { farGate(b, false); return b; }
  const at = from(DOOR.z);
  slab(b, at, false, false);
  signs(b, at, false);
  b.quad(at(-1.9, 1.1, 0.02), at(1.9, 1.1, 0.02), at(1.6, 0.02, 0.05), at(-1.6, 0.02, 0.05), SMOOTH, EDGE.NONE); // ausgetretene Schwelle
  for (const s of [-1, 1]) holly(b, at, [s * 2.75, 0.75], 3.5 + s * 0.15, rng, false);
  return b;
}

/** Danach: Türen zerschlagen, der Eingang von Blöcken und den ausgerissenen Bäumen versperrt. */
export function buildWestGateBroken(plain = false) {
  const b = new Solid(), rng = dice(113);
  if (plain) { farGate(b, true); return b; }
  const at = from(DOOR.z);
  slab(b, at, false, true);
  hollow(b, at);
  trace(b, at, 0.03, arc(WIDE + 0.12, HIGH + 0.06, 16).slice(0, 13), 0.06); // ein Rest des Bogens
  // Haufen im Eingang: unten große Blöcke, oben kleinere
  for (const [u, v, z, r] of [[-0.85, 0.2, -0.1, 0.6], [0.3, 0.35, -0.1, 0.68], [1.0, 0.15, -0.1, 0.5], [-0.3, 0.05, 0.45, 0.45], [0.6, 0, 0.5, 0.4], [-0.95, -0.05, 0.45, 0.32], [0.15, -0.1, 0.85, 0.34], [-0.55, -0.15, 0.85, 0.25]]) boulder(b, at(u, v, z), r * S, rng, SMOOTH);
  for (let k = 0; k < 16; k++) boulder(b, at((rng() - 0.5) * 5, 0.8 + rng() * 1.3, -0.12), (0.12 + rng() * 0.24) * S, rng, SMOOTH);
  // Bruchstück eines Türflügels lehnt am Haufen
  const leaf = [[-0.5, 0], [0.45, 0], [0.5, 1.2], [0.1, 1.75], [-0.42, 1.4]], tilt = (u, z, d) => at(-1.55 + u * 0.92 + z * 0.12, 1.15 - z * 0.42 + d, z * 0.88);
  for (const d of [0, -0.16]) for (let i = 1; i + 1 < leaf.length; i++) { const [p, q, r] = [leaf[0], leaf[i], leaf[i + 1]].map(([u, z]) => tilt(u, z, d)); b.quad(p, q, r, lerp3(p, r, 0.01), SMOOTH, EDGE.NONE); }
  leaf.forEach((p, i) => { const q = leaf[(i + 1) % leaf.length]; b.quad(tilt(...p, 0), tilt(...q, 0), tilt(...q, -0.16), tilt(...p, -0.16), SMOOTH, EDGE.NONE); });
  trace(b, (u, v, z) => tilt(u, z, 0.03), 0, [[0, 0.1], [0.02, 1.2]], 0.06); trace(b, (u, v, z) => tilt(u, z, 0.03), 0, [[0.02, 0.6], [0.28, 0.75], [0.3, 1]], 0.045);
  holly(b, at, [-3.1, 1.2], 3.3, rng, false, 0.18); holly(b, at, [3.2, 1.35], 3.5, rng, false, Math.PI - 0.1);
  return b;
}

/** Felswand von Westen nach Osten. base: Gelände am Fuß, low: Gelände am Rücken. */
const CLIFF = [
  { foot: [3616.0, 1307.4], edge: [3616.3, 1306.7], back: [3617.4, 1302.8], h: 0.4, base: 2.2, low: 9.4 },
  { foot: [3617.6, 1308.4], edge: [3617.9, 1307.0], back: [3618.8, 1301.0], h: 1.9, base: 3.9, low: 12.4, wild: 1.8 },
  { foot: [3620.6, 1308.3], edge: [3620.8, 1307.0], back: [3621.2, 1300.0], h: 4.6, base: 5.2, low: 14.5, wild: 1.6 },
  { foot: [3623.4, 1308.0], edge: [3623.5, 1307.1], back: [3623.8, 1299.6], h: 7.0, base: 5.0, low: 14.6, wild: 0.6 },
  { foot: [3626.2, 1307.7], edge: [3626.3, 1307.0], back: [3626.4, 1299.4], h: 7.4, base: 4.8, low: 17.2, wild: 0.35 },
  { foot: [3629.0, 1307.3], edge: [3629.1, 1306.6], back: [3629.2, 1299.4], h: 7.6, base: 5.0, low: 18.8, wild: 0.6 },
  { foot: [3631.8, 1307.4], edge: [3632.0, 1306.0], back: [3632.4, 1299.8], h: 7.0, base: 5.8, low: 17.8, wild: 1.4 },
  { foot: [3635.0, 1308.4], edge: [3635.0, 1306.8], back: [3635.0, 1301.4], h: 5.8, base: 7.6, low: 17.4 },
  { foot: [3638.0, 1308.8], edge: [3638.0, 1307.6], back: [3637.8, 1303.6], h: 3.6, base: 7.0, low: 18.8 },
  { foot: [3640.6, 1308.6], edge: [3640.6, 1307.8], back: [3640.4, 1305.4], h: 0.6, base: 6.8, low: 14.4 },
];
const LEVEL = 2.95; // Spiegel des Sees. Das Ufer ergibt sich aus dem Gelände, das ihn durchstößt
const LAKE = [[3622.6, 1312.4], [3625.6, 1311.0], [3630.0, 1311.4], [3634.6, 1311.2], [3638.2, 1311.8], [3640.2, 1313.4], [3640.6, 1315.4], [3639.6, 1317.6], [3637.2, 1319.2], [3633.6, 1319.0], [3630.4, 1320.4], [3627.2, 1321.4], [3624.0, 1320.2], [3622.8, 1317.2]];

function pine(b, [x, y, z], high, rng) { for (const [low, top, r] of [[0.1, 0.62, 0.26], [0.42, 1, 0.18]]) b.loft([ring(6, r * high, z + low * high, { cx: x, cy: y, rot: rng() }), ring(6, 0.02, z + top * high, { cx: x, cy: y })], { stuff: STUFF.GREEN, edge: EDGE.NONE }); }

/** Felswand über dem Tor und der aufgestaute See. */
export function buildGateCliff(plain = false) {
  const b = new Solid(), rng = dice(4319), O = SITES["West Gate"].at, per = plain ? 1 : 2;
  const wall = cliffWall(O, CLIFF, plain ? 26 : 74, rng, per).draw(b);
  const lake = LAKE.map(([x, y]) => [x - O[0], y - O[1], LEVEL]);
  b.cap(lake, STUFF.ROOF);
  if (plain) return b;
  for (let i = 0; i < 26; i++) { const u = 0.08 + rng() * 0.84, p = wall.at(u, 0.02); if (Math.abs(p[0] - DOOR.x) > 3.9) boulder(b, [p[0] + (rng() - 0.5) * 0.6, p[1] + rng() * 1.2, p[2] - 0.15], 0.16 + rng() * 0.3, rng); } // Geröll am Fuß
  for (let i = 0; i < 60; i++) { const u = 0.08 + rng() * 0.84, v = 0.42 + rng() * 0.45, p = wall.at(u, v); if (Math.abs(p[0] - DOOR.x) > 4.2 || v > 0.62) pine(b, p, 0.8 + rng() * 0.6, rng); } // Kiefern auf den Absätzen
  for (let i = 0; i < 34; i++) { // Blöcke am Ufer, am dichtesten am Damm im Osten
    const k = i < 14 ? 4 + rng() * 4 : rng() * lake.length, a = lake[Math.floor(k) % lake.length], e = lake[(Math.floor(k) + 1) % lake.length], t = k % 1;
    boulder(b, [a[0] + (e[0] - a[0]) * t + (rng() - 0.5) * 0.5, a[1] + (e[1] - a[1]) * t + (rng() - 0.5) * 0.5, LEVEL - 0.25], (i < 14 ? 0.35 : 0.14) + rng() * 0.32, rng);
  }
  return b;
}
