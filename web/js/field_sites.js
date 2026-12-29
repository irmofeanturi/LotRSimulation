/**
 * Pflanzplan für die Landschaft aus Körpern (field_sites.js), bisher nur rund um den Pelennor. Läuft in hires_worker.js, denn nur
 * dort sind Wege, Wasser, Hänge und Entdeckungen bekannt. Heraus kommen Standorte je Modell, gezeichnet werden sie in
 * field_layer.js. Nach dem Buch liegen in der Mauer Äcker, Obstgärten und Höfe mit Darre und Scheune, jenseits des Flusses der
 * verwilderte Garten Ithilien. Reine Zahlen, bei jedem Laden gleich.
 */

import { mulberry32 } from "./hires_art.js";
import { SITES } from "./solid_sites.js";

/** Ellipse, in der Körper statt Zeichnungen stehen: Mitte und Halbmesser in Daten-Pixeln. */
export const FIELD = { at: [4118, 1884], r: [100, 78] };
export const KINDS = ["oak", "poplar", "pine", "fruit", "bush", "hedge", "house", "barn", "oast", "stack", "rock", "plot", "ruin"];
export const PER = 9; // Zahlen je Standort: x, y, Höhe, Größe, Drehung, Farbe, ab welcher Vergrößerung, Zufall, Breite zu Tiefe
const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));

export const edgeOf = (x, y) => Math.hypot((x - FIELD.at[0]) / FIELD.r[0], (y - FIELD.at[1]) / FIELD.r[1]);
/** Diese Zeichnungen ersetzt die Landschaft. Was einen Namen hat, bleibt. */
const GIVES_WAY = /^(tree_|dead_tree|bush|grass|rock|field|vineyard|village|ruin_arnor|streu|detail_tall|detail_gnarled)/;
export const isReplaced = (o) => GIVES_WAY.test(o.sprite) && !o.f?.properties.name_de && edgeOf(o.x, o.ground ?? o.y) < 1;

const STEP = 0.25, W = (FIELD.r[0] * 2) / STEP, H = (FIELD.r[1] * 2) / STEP, X0 = FIELD.at[0] - FIELD.r[0], Y0 = FIELD.at[1] - FIELD.r[1];

/** Weiches Rauschen von 0 bis 1, Flecken etwa so groß wie size. */
function patch(x, y, size, seed) {
  const h = (i, j) => { let n = Math.imul(i + seed * 31, 374761393) ^ Math.imul(j - seed * 17, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), f = s(u - i), g = s(v - j);
  return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g;
}
const inside = (ring, x, y) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };

/** env: lift(x, y), wet(x, y), ways, details, replaced. */
export function plantField({ lift, wet, ways, details, replaced }) {
  const rng = mulberry32(3019), out = KINDS.map(() => []), full = new Uint8Array(W * H), wood = new Uint8Array(W * H);
  const { walls } = SITES.Rammas, home = [...walls[0], ...walls[1], [4094, 1890], [4094, 1864], [4104, 1862]];
  const each = (x, y, r, f) => { for (let j = Math.max(0, Math.floor((y - r - Y0) / STEP)); j <= Math.min(H - 1, (y + r - Y0) / STEP); j++) for (let i = Math.max(0, Math.floor((x - r - X0) / STEP)); i <= Math.min(W - 1, (x + r - X0) / STEP); i++) if (Math.hypot(X0 + (i + 0.5) * STEP - x, Y0 + (j + 0.5) * STEP - y) <= r) f(j * W + i); };
  const block = (x, y, r, sheet = full) => each(x, y, r, (i) => { sheet[i] = 1; });
  const free = (x, y, r, sheet = full) => { if (edgeOf(x, y) > 1) return false; let ok = true; each(x, y, Math.max(r, STEP), (i) => { if (sheet[i]) ok = false; }); return ok; };
  const along = (pts, step, f) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l / step)); for (let k = 0; k < n; k++) f(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, (bx - ax) / (l || 1), (by - ay) / (l || 1)); } };

  // Wo nichts stehen kann: Wasser, steiler Fels, Wege, Mauer, Städte, Entdeckungen
  for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) {
    const x = X0 + (i + 1) * STEP, y = Y0 + (j + 1) * STEP;
    if (wet(x, y) || lift(x, y) > 6 || Math.abs(lift(x + 1.5, y) - lift(x - 1.5, y)) + Math.abs(lift(x, y + 1.5) - lift(x, y - 1.5)) > 1.7) for (const q of [0, 1, W, W + 1]) full[j * W + i + q] = 1;
  }
  const roads = ways.filter((w) => w.kind && w.pts.some(([x, y]) => edgeOf(x, y) < 1));
  for (const w of roads) along(w.pts, 0.4, (x, y) => block(x, y, w.props.kind === "path" ? 0.4 : 0.65));
  for (const wall of walls) along(wall, 0.4, (x, y) => block(x, y, 0.5));
  block(...SITES["Minas Tirith"].at, SITES["Minas Tirith"].ring + 1.2);
  for (const [x, y, r] of [[4128, 1877, 8], [4141, 1877, 9], [4115, 1895, 3], [4120, 1894.5, 4], [4126, 1893, 4], ...Object.values(SITES).filter((s) => s.clear && edgeOf(...s.at) < 1).map((s) => [...s.at, 6]), [...SITES["Minas Morgul"].at, 10]]) block(x, y, r);
  for (const d of details) {
    const k = d.scale ?? 1, w = (d.half ?? 4) * k, g = d.ground ?? d.y;
    if (edgeOf(d.x, g) > 1.1 || d.id === "gondor-rammas") continue;
    for (let t = -1; t <= 1; t += 0.25) for (const q of [0.2, 1.1, 2]) block(d.x + t * w, g + q, 0.7); // davor bleibt frei, sonst verdeckt ein Baum die Zeichnung
  }

  const put = (kind, x, y, size, { rot = rng() * 6.283, hue = rng(), from = 0, long = 1 } = {}) => {
    const z = Math.max(0, lift(x, y));
    out[K[kind]].push(x, y, z < 0.05 ? 0 : z, size, rot, hue, from, rng(), long);
  };
  /** Am Rand der Landschaft stehen die Bäume größer, wie die gezeichneten dahinter. */
  const coarse = (x, y) => 1 + 1.3 * Math.max(0, Math.min(1, (edgeOf(x, y) - 0.7) / 0.3));
  /** Weiter außen dünnt alles aus, sonst endete die Landschaft an einer Linie. */
  const thin = (x, y) => rng() > Math.max(0, edgeOf(x, y) - 0.72) / 0.28;
  const tree = (kind, x, y, size, opt) => { if (!free(x, y, 0.2) || !thin(x, y)) return false; block(x, y, size * 0.2); put(kind, x, y, size * coarse(x, y), opt); return true; };

  // Die Bäume und Dörfer der Übersicht bleiben an ihrem Platz, daraus wächst alles Weitere
  const villages = [];
  for (const o of replaced) {
    const x = o.x, y = o.ground ?? o.y;
    if (/^village/.test(o.sprite)) villages.push([x, y]);
    else if (/^ruin/.test(o.sprite)) { if (free(x, y, 1.2)) { put("ruin", x, y, 1); block(x, y, 1.6); } }
    else if (/^(tree_|detail_)/.test(o.sprite) && !o.late && free(x, y, 0.3)) { put(/pine|tall/.test(o.sprite) ? "pine" : "oak", x, y, Math.min(2.5, (o.h || 5) * 0.4) * coarse(x, y) ** 0.6); block(x, y, 0.5); }
  }

  /** Ein Acker oder Obstgarten mit Hecken am Rand, l lang, d tief, um t gedreht. */
  const field = (px, py, l, d, t, orchard) => {
    const [q, w] = [Math.cos(t), Math.sin(t)], on = (e, f) => [px + q * e - w * f, py + w * e + q * f];
    const corners = [-0.5, 0, 0.5].flatMap((e) => [-0.5, 0, 0.5].map((f) => on(e * l, f * d)));
    if (!corners.every(([x, y]) => free(x, y, 0.2) && lift(x, y) < 1.1)) return;
    put("plot", px, py, l, { rot: t, hue: orchard ? 0.45 : rng(), long: d / l, from: 0 });
    if (orchard) for (let e = -0.38; e < 0.4; e += 0.5 / l) for (let f = -0.34; f < 0.4; f += 0.42 / d) put("fruit", ...on(e * l + (rng() - 0.5) * 0.08, f * d + (rng() - 0.5) * 0.08), 0.52 + rng() * 0.12, { from: rng() < 0.3 ? 3 : 5.5 });
    else if (rng() < 0.45) for (let k = 0; k < 4; k++) put("stack", ...on((rng() - 0.5) * l * 0.7, (rng() - 0.5) * d * 0.6), 0.3 + rng() * 0.08, { from: 8 });
    for (const [e, f, turn, len] of [[0, -0.54, 0, l], [0, 0.54, 0, l], [-0.53, 0, 1.571, d], [0.53, 0, 1.571, d]]) {
      if (rng() < 0.25) continue;
      const n = Math.round(len / 0.62);
      for (let k = 0; k < n; k++) {
        const m = (k + 0.5) / n - 0.5, [x, y] = turn ? on(e * l, m * d) : on(m * l, f * d);
        if (rng() < 0.12 || !free(x, y, 0.1)) continue;
        if (rng() < 0.13) put("oak", x, y, 0.95 + rng() * 0.45, { from: 5 + rng() * 2 }); else put("hedge", x, y, 0.5, { rot: t + turn, from: 5 });
      }
    }
    for (let e = -0.5; e <= 0.5; e += 0.3 / l) for (let f = -0.5; f <= 0.5; f += 0.3 / d) block(...on(e * l, f * d), 0.28);
  };
  /** Ein Hof: Haus, Scheune, Darre, darum Äcker, Hecken und ein Obstgarten. */
  const farm = (cx, cy, rich) => {
    const a = rng() * 6.283, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    put("house", cx, cy, 0.95 + rng() * 0.2, { rot: a, from: 0 });
    const barn = at(0.15, 1.35); if (free(...barn, 0.4)) { put("barn", ...barn, 0.9 + rng() * 0.25, { rot: a + (rng() < 0.5 ? 0 : 1.571), from: 5 }); block(...barn, 0.6); }
    const oast = at(-1.15, 0.85); if (rich && rng() < 0.6 && free(...oast, 0.25)) { put("oast", ...oast, 1, { from: 6 }); block(...oast, 0.35); }
    block(cx, cy, 0.8);
    const sides = [[2.9, 0.2], [-3.0, 0.1], [0.1, -2.3], [0.3, 3.5]].sort(() => rng() - 0.5).slice(0, rich ? 4 : 2);
    sides.forEach(([u, v], n) => field(...at(u, v), 2.6 + rng() * 0.9, 1.7 + rng() * 0.6, a + (rng() - 0.5) * 0.12, n === 0 && rng() < 0.7));
    for (let k = 0; k < 3; k++) { const [x, y] = at(-1.2 + rng() * 2.6, -0.95 - rng() * 0.3); tree(rng() < 0.4 ? "poplar" : "oak", x, y, 1.1 + rng() * 0.5, { from: k ? 5 : 0 }); }
  };
  for (const [vx, vy] of villages) for (let k = 0, n = 0; k < 40 && n < 7; k++) {
    const r = 0.6 + Math.sqrt(rng()) * 3.2, q = rng() * 6.283, x = vx + Math.cos(q) * r, y = vy + Math.sin(q) * r * 0.9;
    if (free(x, y, 0.75)) { put(n % 3 === 2 ? "barn" : "house", x, y, 0.95 + rng() * 0.2, { from: n < 3 ? 0 : 4 }); block(x, y, 0.8); n++; }
  }
  const farms = [], spread = (n, gap, where, rich) => { for (let k = 0; k < n; k++) { const x = X0 + rng() * W * STEP, y = Y0 + rng() * H * STEP; if (!where(x, y) || !free(x, y, 1.1) || lift(x, y) > 0.8 || edgeOf(x, y) > 0.9 || farms.some(([a, b, g]) => Math.hypot(a - x, b - y) < Math.max(g, gap))) continue; farms.push([x, y, gap]); farm(x, y, rich); } };
  const yard = (x, y) => inside(home, x, y);
  spread(9000, 4.3, yard, true);
  spread(2500, 9, (x, y) => !yard(x, y) && x < 4128 && y > 1896, true); // Lossarnach und das Ufer im Süden
  spread(700, 15, (x, y) => x < 4132 && y < 1862, false); // Anórien, nur vereinzelt

  // Zwischen den Höfen liegt in der Mauer Acker an Acker
  for (let k = 0; k < 5000; k++) {
    const x = 4094 + rng() * 30, y = 1859 + rng() * 40, t = patch(x, y, 22, 3) * 3 + (rng() < 0.5 ? 0 : 1.571);
    if (yard(x, y)) field(x, y, (k < 2500 ? 1.7 : 1.1) + rng() * (k < 2500 ? 1.3 : 0.5), (k < 2500 ? 1.1 : 0.8) + rng() * 0.6, t, rng() < 0.16);
  }

  // Bäume an den Straßen der Ebene
  for (const w of roads) if (w.props.kind === "haupt") { let n = 0; along(w.pts, 1.5, (x, y, dx, dy) => { n++; if (x > 4126 || patch(x, y, 16, 5) < 0.45) return; const side = n % 2 ? 1.15 : -1.15; tree("poplar", x - dy * side, y + dx * side, 1.35 + rng() * 0.4, { from: n % 4 < 2 ? 3 : 5 }); }); }

  // Wälder: Ithilien im Osten, der Drúadanwald im Nordwesten, sonst kleine Haine
  for (let k = 0; k < 26000; k++) {
    const x = X0 + rng() * W * STEP, y = Y0 + rng() * H * STEP, east = x > 4136, druadan = x < 4104 && y < 1858, p = patch(x, y, 15, 1) * 0.65 + patch(x, y, 6, 2) * 0.35, h = lift(x, y);
    const need = yard(x, y) ? 0.74 : east ? 0.47 : druadan ? 0.4 : 0.62;
    if (p < need || h > 4.5) continue;
    if (!free(x, y, 0.34, wood) || !free(x, y, 0.25) || !thin(x, y)) continue;
    const deep = Math.min(1, (p - need) * 6), kind = east ? (rng() < 0.3 ? "pine" : rng() < 0.22 ? "poplar" : "oak") : druadan ? (rng() < 0.45 ? "pine" : "oak") : h > 0.8 ? "pine" : "oak";
    const size = (kind === "oak" ? 1.15 : 1.4) * (0.75 + 0.35 * deep + rng() * 0.3);
    block(x, y, (0.36 + rng() * 0.25) * coarse(x, y), wood);
    put(kind, x, y, size * coarse(x, y), { from: rng() < 0.14 ? 0 : 2.6 + rng() * 5, hue: Math.min(1, rng() * 0.7 + p * 0.4) });
  }
  // Büsche und Felsen, zum Hang hin mehr
  for (let k = 0; k < 5200; k++) {
    const x = X0 + rng() * W * STEP, y = Y0 + rng() * H * STEP, h = lift(x, y), stony = h > 0.25 && h < 5;
    if (yard(x, y) && rng() < 0.6 || !free(x, y, 0.25) || !free(x, y, 0.2, wood) || !thin(x, y)) continue;
    if (stony ? rng() < 0.6 : patch(x, y, 9, 7) > 0.72) { const big = rng() ** 3; put("rock", x, y, 0.28 + big * 0.75, { from: big > 0.4 ? 3 : 6 + rng() * 3 }); block(x, y, 0.3 + big * 0.5); }
    else if (patch(x, y, 11, 8) > 0.42) { put("bush", x, y, 0.32 + rng() * 0.25, { from: 6 + rng() * 5 }); block(x, y, 0.25); }
  }
  return out.map((l) => new Float32Array(l));
}
