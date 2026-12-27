/**
 * Formt das Höhenmodell nach (relief_shape.js): Grate, Gipfel, Täler, Kare und freie Flächen, die ein Gebirge in seiner
 * Datei als TERRAIN einträgt. Maße in Daten-Pixeln, `h` in Tausend Höheneinheiten: Ein hoher Gipfel des Nebelgebirges
 * liegt etwa 25 über seinem Tal, ein Pass 8.
 *
 *   { kind: "grat",   pts: [[x, y, h], ...], w: 14 }  Kamm, w = halbe Breite des Hangs, fällt beiderseits ab
 *   { kind: "gipfel", at: [x, y], r: 18, h: 9 }       einzelner Berg auf dem vorhandenen Gelände
 *   { kind: "tal",    pts: [[x, y, h], ...], w: 9 }   schneidet h tief ein, w = halbe Breite des Talgrunds
 *   { kind: "kar",    at: [x, y], r: 8, h: 4 }        runde Mulde, etwa für einen Bergsee
 *   { kind: "frei",   at: [x, y], r: [30, 18] }       hier liegt kein Gebirge (Ort, Ebene), weicher Rand
 */

const FULL = 22000 / 4096; // wie VOLL in export_relief.py

function reach(t) {
  const pts = t.pts ?? [t.at], r = (Array.isArray(t.r) ? Math.max(...t.r) : t.r ?? t.w) * (t.kind === "grat" || t.kind === "tal" ? 2.2 : 1.6);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r];
}

/** Abstand zur Linie und Höhe an der nächsten Stelle. */
function nearLine(pts, x, y) {
  let best = Infinity, h = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay, ah = 0] = pts[i - 1], [bx, by, bh = 0] = pts[i], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
    if (d < best) { best = d; h = ah + (bh - ah) * t; }
  }
  return [best, h];
}

/** Höhenänderung an einer Stelle: [Tausend Höheneinheiten, Anteil Gebirge oder null]. */
function change(t, x, y) {
  if (t.kind === "grat") { const [d, h] = nearLine(t.pts, x, y), r = t.w * 0.12, k = Math.max(0, 1 - (Math.hypot(d, r) - r) / (t.w * 2)); return [h * k ** 1.5, /* Kamm leicht gerundet */ Math.min(1, k * 2.2)]; }
  if (t.kind === "tal") { const [d, h] = nearLine(t.pts, x, y), k = Math.max(0, Math.min(1, 2 - d / t.w)); return [-h * k * k * (3 - 2 * k), null]; }
  const d = Math.hypot(x - t.at[0], y - t.at[1]);
  if (t.kind === "gipfel") { const k = Math.max(0, 1 - d / t.r); return [t.h * k ** 1.4, Math.min(1, k * 2.2)]; }
  if (t.kind === "kar") { const k = Math.max(0, 1 - (d / t.r) ** 2); return [-t.h * k, null]; }
  return [0, null];
}

export function shapeTerrain({ height, mask, W, H, MW, MH }, terrain) {
  for (const t of terrain) {
    const [x0, y0, x1, y1] = reach(t);
    const each = (w, h, step, put) => { for (let j = Math.max(0, Math.floor(y0 / step)); j <= Math.min(h - 1, y1 / step); j++) for (let i = Math.max(0, Math.floor(x0 / step)); i <= Math.min(w - 1, x1 / step); i++) put(j * w + i, (i + 0.5) * step, (j + 0.5) * step); };
    if (t.kind !== "frei") each(W, H, 2, (n, x, y) => { height[n] = Math.max(0, height[n] + (change(t, x, y)[0] * 1000) / 4096); });
    each(MW, MH, 4, (n, x, y) => {
      if (t.kind === "frei") {
        const [rx, ry] = Array.isArray(t.r) ? t.r : [t.r, t.r], d = Math.hypot((x - t.at[0]) / rx, (y - t.at[1]) / ry), k = Math.max(0, Math.min(1, (d - 0.8) / 0.6));
        mask[n * 2] *= k * k * (3 - 2 * k);
        return;
      }
      const [dh, rock] = change(t, x, y);
      if (rock !== null) mask[n * 2] = Math.max(mask[n * 2], rock * 255);
      mask[n * 2 + 1] = Math.max(0, Math.min(255, mask[n * 2 + 1] + ((dh * 1000) / 4096 / FULL) * 255));
    });
  }
}
