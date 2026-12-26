/**
 * Erdung (hires_grounding.js): Was gebaut ist, steht im Boden statt auf ihm. Zu jeder fertigen Zeichnung eines Hauses,
 * einer Ruine oder eines Ortes kommen dazu: Schlagschatten je Grundmauer, Erde und Gras am Sockel, ausgetretener
 * Boden ringsum. Dazu Fußpfade vom Dorf zur nächsten Straße und Quellen, wo ein Bach beginnt.
 * Aufgerufen von hires_worker.js, die Zeichnungen der Pakete bleiben unverändert. Alles in Daten-Pixeln.
 */

import { TONE as T, blob, chaikin, fx, hashXY, lerp, mulberry32, ribbon, stroke } from "./hires_art.js";
import { isBarren } from "./regions.js";

const barrenAt = (o) => (o.burnt ? "dark" : isBarren(o.row)); // burnt: in Mordor, setzt hires_worker.js

const BUILT = /^(village|ruin|barrow|orc_camp|angmar_spire|elven_spire|detail_standing|detail_watermill)/;
const DWELLING = /^village/;
/** Boden, Dunst und Bewuchs tragen nichts und werfen hier keinen Schatten. */
const LOOSE = new Set([T.SHADOW, T.MIST, T.GLOW, T.SMOKE, T.HATCH, T.EARTH, T.ASH, T.GRASS, T.GRASS_L, T.HILL_D, T.HILL_M, T.HILL_L, T.WATER, T.WATER_L, T.FOAM, T.RIVER, T.RIVER_BANK]);
const CAST = fx({ a: 0.85, feather: 0.45 }), SOCKET = fx({ a: 0.5, feather: 0.3, min: 2 }), WORN = fx({ soft: true, a: 0.4 }), BLADE = fx({ a: 0.85 });
const MAX_FEET = 26; // Grundmauern je Zeichnung, mehr sieht man nicht

/** Braucht dieses Objekt festen Boden? */
export const isBuilt = (o) => (o.d ? !o.d.flat && !o.d.under && o.d.on !== "water" && o.d.stage < 5 : Boolean(o.props) || BUILT.test(o.sprite));

const boxOf = (ring) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
};

/** Grundmauern: Umrisse, unter denen nichts mehr kommt. Dächer, Fahnen und Fenster fallen dabei heraus. */
function feetOf(parts) {
  const solid = parts.filter((p) => !LOOSE.has(p.tone) && !p.f?.soft && (p.f?.a ?? 1) > 0.6).map((p) => ({ p, ...boxOf(p.ring) }));
  const feet = [];
  for (const q of solid) {
    const { x0, y0, x1, y1, p } = q, h = y1 - y0;
    if (p.tone !== T.INK || p.f?.foot || x1 - x0 < 1 || h < 0.7) continue;
    const low = p.ring.filter(([, y]) => y > y1 - Math.min(0.5, h * 0.2)).map(([x]) => x), a = Math.min(...low), b = Math.max(...low), mid = (a + b) / 2;
    if (b - a < 0.7) continue;
    const reach = h < 1.6 ? 5 : 2;
    if (solid.some((s) => s !== q && s.x0 < mid && s.x1 > mid && s.y1 > y1 + 0.25 && s.y0 < y1 + reach)) continue;
    feet.push({ sk: p.sk, a, b, y: y1, h });
  }
  return feet.sort((p, q) => q.b - q.a - p.b + p.a).slice(0, MAX_FEET);
}

/** Zusätzliche Flächen [Ebene, Ton, Umriss, Art] für ein Objekt. wet(x, y): dort ist Wasser. */
export function groundingOf(o, parts, wet) {
  const feet = feetOf(parts).filter(({ a, b, y }) => !wet((a + b) / 2, y) && !wet((a + b) / 2, y + 2));
  if (!feet.length) return [];
  const out = [], rng = mulberry32(hashXY(o.x, o.y, 0x6b1d)), barren = barrenAt(o), base = parts[0].sk;
  const soil = barren === "dark" ? T.ASH : barren ? T.SAND_D : T.EARTH, green = barren === "dark" ? T.MORD_D : barren ? T.SAND_D : T.HILL_D;
  const x0 = Math.min(...feet.map((q) => q.a)), x1 = Math.max(...feet.map((q) => q.b)), y0 = Math.min(...feet.map((q) => q.y)), y1 = Math.max(...feet.map((q) => q.y));
  const w = (x1 - x0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = w + 1.8, ry = (y1 - y0) / 2 + 1.6;
  const dry = [-1, 0, 1].every((u) => [-1, 0, 1].every((v) => !wet(cx + u * rx * 1.1, cy + v * ry * 1.1)));
  if (w > 3.2 && dry) {
    out.push([base - 0.8, green, blob(cx + 0.4, cy + 0.4, rx * 1.2, ry * 1.3, 16, rng, 0.2), WORN]);
    out.push([base - 0.7, soil, blob(cx, cy + 0.3, rx, ry, 16, rng, 0.22), WORN]);
  }
  for (const { sk, a, b, y, h } of feet) {
    const len = Math.min(3.4, h * 0.5);
    out.push([sk - 0.5, T.SHADOW, [[a + 0.2, y - 0.4], [b, y - 0.55], [b + len, y - 0.05], [b + len * 0.75, y + 0.3], [b, y + 0.42], [a + 0.3, y + 0.3]], CAST]);
    const n = Math.max(2, Math.round((b - a) / 0.9)), up = Math.min(0.42, h * 0.16);
    const crest = Array.from({ length: n + 1 }, (_, i) => [lerp(a, b, i / n), y - up * (0.3 + rng() * 0.9)]);
    out.push([sk + 2.5, green, [...crest, [b + 0.1, y + 0.16], [a - 0.1, y + 0.16]], SOCKET]);
    for (let i = 0; i < n; i++) {
      if (rng() < 0.45) continue;
      const x = lerp(a - 0.3, b + 0.3, (i + rng()) / n), t = y + 0.12 + rng() * 0.2, s = 0.3 + rng() * 0.32;
      if (barren) { out.push([sk + 3.5, barren === "dark" ? T.ROCK_D : T.SAND, blob(x, t, s * 0.6, s * 0.36, 6, rng, 0.2), BLADE]); continue; }
      for (const k of [-0.5, 0.05, 0.55]) out.push([sk + 3.5, k > 0.3 ? T.LEAF_D : T.GRASS, stroke(x + k * 0.22, t, x + k * s * 1.3, t - s * (1.25 - Math.abs(k) * 0.6), 0.13, 0.03), BLADE]);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------- Fußpfade
const FAR = 70, NEAR = 5, STEP = 1.4; // so weit läuft ein Pfad bis zur Straße, Abstand der Stützpunkte wie in hires_roads.js
const HOMESTEAD = /^stimmung-(koehler|einoedhof|heckendorf|gasthof)$/;

/** Pfade von Dörfern und Höfen zur nächsten Straße, in der Form von readRoads(). free(x, y): dort kommt man zu Fuß durch. */
export function footpaths(objects, ways, free) {
  const cells = new Map(), key = (x, y) => Math.floor(x / FAR) * 4096 + Math.floor(y / FAR);
  for (const w of ways) if (w.kind && /^(haupt|neben|path)$/.test(w.props.kind)) for (const q of w.pts) { const k = key(...q); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  const out = [];
  for (const o of objects) {
    if (!(o.d ? HOMESTEAD.test(o.d.id) : DWELLING.test(o.sprite))) continue;
    const from = [o.x + 1, o.y + 4.4];
    let best = null, d = FAR;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of cells.get(key(from[0] + i * FAR, from[1] + j * FAR)) ?? []) { const l = Math.hypot(q[0] - from[0], q[1] - from[1]); if (l < d) { d = l; best = q; } }
    if (!best || d < NEAR) continue;
    const h = hashXY(o.x, o.y, 0x2f9), n = Math.max(4, Math.round(d / STEP)), nx = -(best[1] - from[1]) / d, ny = (best[0] - from[0]) / d;
    for (const side of h & 1 ? [1, -1] : [-1, 1]) { // im Bogen, notfalls andersherum
      const bow = side * d * (0.1 + ((h >> 4) & 15) / 110), ph = (h >> 9) & 7;
      const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = Math.sin(Math.PI * t), off = e * (bow + Math.sin(t * 9 + ph) * d * 0.025); return [lerp(from[0], best[0], t) + nx * off, lerp(from[1], best[1], t) + ny * off]; });
      if (!pts.slice(0, -2).every(([x, y]) => free(x, y))) continue;
      out.push({ n: ph, props: { kind: "path", name: barrenAt(o) === "dark" ? "Mordor" : "" }, kind: { w: 0.4 }, pts });
      break;
    }
  }
  return out;
}

/** Filter für Streu-Elemente mit `by: ["hof" | "weg", Abstand]`: Zäune gehören zu Höfen und Feldern, Wegsteine an den Weg. */
export function belongs(objects, ways) {
  const CELL = 20, cells = { hof: new Map(), weg: new Map() }, key = (i, j) => i * 4096 + j;
  const put = (kind, x, y) => { const k = key(Math.floor(x / CELL), Math.floor(y / CELL)), m = cells[kind]; if (!m.has(k)) m.set(k, []); m.get(k).push([x, y]); };
  for (const o of objects) if (o.props || /^(village|field_patch|vineyard|detail_watermill)/.test(o.sprite) || (o.d && HOMESTEAD.test(o.d.id))) put("hof", o.x, o.y);
  for (const w of ways) if (w.kind) for (const [x, y] of w.pts) put("weg", x, y);
  return ({ d, x, y }) => {
    if (!d.by) return true;
    const [kind, r] = d.by, i = Math.floor(x / CELL), j = Math.floor(y / CELL); // r bleibt unter CELL
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((cells[kind].get(key(i + a, j + b)) ?? []).some((q) => Math.hypot(q[0] - x, q[1] - y) < r)) return true;
    return false;
  };
}

// ---------------------------------------------------------------------------------------------- Quellen
const RILL = fx({ feather: 0.12, a: 0.8 }), CORE = fx({ a: 0.75 }), DAMP = fx({ soft: true, a: 0.38 });

/** Anfang jedes Bachs: lose Linienenden, an die kein anderes Wasser anschließt. In Mordor entspringt nichts Klares. streams: MultiLineStrings in Daten-Pixeln. */
export function springsOf(lines, wet) {
  const seen = new Map(), key = ([x, y]) => Math.round(x * 2) * 20000 + Math.round(y * 2);
  for (const l of lines) for (const [i, j] of [[0, 1], [l.length - 1, l.length - 2]]) { const k = key(l[i]), e = seen.get(k); if (e) e.n++; else seen.set(k, { n: 1, at: l[i], to: l[j], bitter: l.bitter }); }
  return [...seen.values()].filter((e) => e.n === 1 && !e.bitter).map(({ at: [x, y], to }) => {
    const l = Math.hypot(to[0] - x, to[1] - y) || 1, u = (x - to[0]) / l, v = (y - to[1]) / l;
    return { x, y, u, v };
  }).filter(({ x, y, u, v }) => [3, 6].every((d) => !wet(x + u * d, y + v * d)));
}

/** Der Bach verliert sich: dünner werdende Rinnsale in feuchtem Grund, bei jeder vierten Quelle ein kleiner Tümpel mit Steinen. */
export function buildSpring(o, out) {
  const seed = hashXY(o.x, o.y, 0x4e11), rng = mulberry32(seed), base = o.sort * 1024, barren = barrenAt(o), { x, y, u, v } = o;
  const add = (l, tone, ring, f = null) => out.raw(base + l, tone, [ring], f);
  /** Rinnsal ab (px, py) in Richtung (du, dv), schlängelt sich und läuft spitz aus. */
  const trickle = (px, py, du, dv, len, w) => {
    const ph = rng() * 6, path = Array.from({ length: 9 }, (_, i) => { const t = i / 8, off = Math.sin(t * 7 + ph) * 0.35 * Math.min(1, t * 3) - Math.sin(ph) * 0.35 * Math.min(1, t * 3) * (1 - t); return [px + du * len * t - dv * off, py + dv * len * t + du * off]; });
    add(1, T.RIVER_BANK, ribbon(path, w * 1.45, 0.07), RILL);
    add(2, T.RIVER, ribbon(path, w * 0.75, 0.02), CORE);
    return path;
  };
  const len = 3.4 + rng() * 4, turn = (a) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];
  add(0, barren === "dark" ? T.MORD_D : T.HILL_D, blob(x + u * len * 0.5, y + v * len * 0.5, 1.6 + Math.abs(u) * len * 0.7, 1.4 + Math.abs(v) * len * 0.7, 14, rng, 0.22), DAMP);
  const main = trickle(x, y, u, v, len, 0.44), arms = rng() < 0.35 ? 0 : 1 + (seed & 1);
  for (let i = 0; i < arms; i++) { const [px, py] = main[2 + i * 2]; trickle(px, py, ...turn((i ? -1 : 1) * (0.5 + rng() * 0.5)), len * (0.35 + rng() * 0.3), 0.24); }
  const [ex, ey] = main[8];
  if ((seed >> 4) % 4 === 0) {
    const pool = chaikin(blob(main[7][0], main[7][1], 1 + rng() * 0.5, 0.5 + rng() * 0.2, 8, rng, 0.28), 1);
    add(1, T.RIVER_BANK, pool.map(([a, b]) => [a * 1 + (a - ex) * 0.16, b + (b - ey) * 0.2]), RILL);
    add(2, T.RIVER, pool, RILL);
  }
  for (let i = 0; i < 4; i++) { // ein paar Steine und Binsen am Rand, nie als Kranz
    const [px, py] = main[3 + i], s = 0.13 + rng() * 0.2, side = rng() < 0.5 ? -1 : 1, qx = px - v * side * (0.5 + rng()), qy = py + u * side * (0.4 + rng() * 0.5);
    if (rng() < 0.5) { add(4, T.INK, blob(qx, qy, s * 1.35, s, 7, rng, 0.16), BLADE); add(5, barren === "dark" ? T.ROCK_D : T.STONE, blob(qx - 0.03, qy - 0.04, s * 1.1, s * 0.75, 7, rng, 0.16)); }
    else if (!barren) for (const k of [-0.3, 0, 0.3]) add(6, k ? T.GRASS : T.LEAF_D, stroke(qx + k * 0.3, qy, qx + k * 1.1, qy - 0.55 - rng() * 0.3, 0.12, 0.03), BLADE);
  }
}
