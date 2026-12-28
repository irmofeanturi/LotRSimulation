/**
 * Orte, die im Gelände als echte Körper stehen (solid_sites.js). Reine Zahlen ohne Grafikkarte: hires_worker.js lässt dafür die
 * Zeichnung weg, führt die Wege ans Tor und rückt Namen und Entdeckungen mit. Das Modell steht in solid_<ort>.js, eingetragen in
 * solid_layer.js. Winkel im Bogenmaß von Osten über Süden.
 */

const GATE = 0.42; // Das Große Tor schaut nach Osten, etwas zum Harlond hin: Dort kommt die Straße an
/** Osgiliath und der Harlond stehen in Daten-Pixeln, die Kais folgen der Uferlinie. */
const place = ({ at, scale }, r, a, z) => ({ x: at[0] + Math.cos(a) * r * scale, ground: at[1] + Math.sin(a) * r * scale, high: z * scale });

const CITY = { at: [4100.3, 1887.4], scale: 0.37 };
export const SITES = {
  "Minas Tirith": {
    ...CITY, gate: GATE, ring: 8.1, // Halbmesser samt Felsfuß in Daten-Pixeln
    frame: [-10, -9.4, 6.8, 13, -1.7], // Platz der Zeichnung vom Punkt des Ortes aus: links, oben, rechts, unten, Mitte
    finds: { "gondor-weisser-baum": place(CITY, 3.6, GATE, 17.6), "gondor-kraeutergarten": place(CITY, 6.9, GATE + 1.15, 14.9) },
  },
  Osgiliath: { at: [4135, 1877.5], scale: 1, frame: [-11, -9, 13, 17.5, 3], finds: {}, clear: 18, broken: [4131.7, 4138.3] }, // zwischen diesen x liegt kein Weg, dort ist die Brücke fort
  Harlond: { at: [4120.4, 1896], scale: 1, frame: [3, -13, 17, -1.6, 10], finds: {} },
  "Minas Morgul": {
    at: [4206.3, 1846.8], scale: 0.36, gate: 1.88, ring: 7.4, tip: 1830.5, frame: [-6.5, -23.5, 9, 4.5, 1.3], finds: {},
    brook: [[4216.2, 1854.6], [4214.8, 1855.2], [4213.2, 1855.7], [4211.4, 1856.5], [4209.6, 1856.9], [4207.8, 1856.8], [4206, 1857], [4204.2, 1857.1], [4202.4, 1856.9], [4200.8, 1856.4], [4199.2, 1856], [4197.7, 1855.9]], // der Morgulduin läuft vor der Stadt vorbei, die Karte ließ ihn mitten darin entspringen
    spur: [[4200.6, 1861.5], [4201.8, 1861.1], [4202.8, 1860.5], [4203.5, 1859.6], [4203.9, 1858.5]], // Abzweig von der Morgul-Straße zur Brücke
  },
};

/** Der Morgulduin beginnt am Berg hinter der Stadt und fließt unter der Brücke hindurch. */
export function leadBrook(features, toData, toLngLat) {
  const { brook } = SITES["Minas Morgul"], ahead = [[4197.7, 1853, 1855.9], [4195.7, 1853.4, 1855.7], [4191.5, 1854.5, 1855.7]], near = (c, x, y) => { const p = toData(...c); return Math.hypot(p[0] - x, p[1] - y) < 1.5; };
  return features.map((f) => {
    if (f.properties.kind !== "stream" || !f.geometry.coordinates.some((l) => ahead.some(([x, y]) => near(l[0], x, y) || near(l.at(-1), x, y)))) return f;
    const moved = (c) => { const p = ahead.find(([x, y]) => near(c, x, y)); return p ? toLngLat(p[0], p[2]) : c; };
    const coordinates = f.geometry.coordinates.map((l) => (near(l[0], 4206, 1853) ? brook.map((p) => toLngLat(...p)) : l.map(moved)));
    return { ...f, properties: { ...f.properties, w: Math.max(0.4, f.properties.w) }, geometry: { ...f.geometry, coordinates } };
  });
}
/** Kurzer Weg von der Straße zur Brücke, gezeichnet wie die Straße selbst. */
export const withSpur = (ways) => { const main = ways.find((w) => /^Morgul/.test(w.props.name)); return main ? [...ways, { ...main, pts: SITES["Minas Morgul"].spur }] : ways; };

/** Wege enden am Tor statt mitten in der Stadt: Was im Ring liegt, fällt weg, von dort führt ein Bogen außen herum. */
export function leadToGate(pts) {
  for (const { at: [cx, cy], gate, ring } of Object.values(SITES).filter((s) => s.gate !== undefined)) {
    const inside = ([x, y]) => Math.hypot(x - cx, y - cy) < ring + 1.2;
    const lead = (list) => { // list endet in der Stadt
      let n = list.length;
      while (n && inside(list[n - 1])) n--;
      if (n === list.length || !n) return list;
      const [x, y] = list[n - 1], from = Math.atan2(y - cy, x - cx), r0 = Math.hypot(x - cx, y - cy);
      const turn = Math.atan2(Math.sin(gate - from), Math.cos(gate - from)), steps = Math.ceil(Math.abs(turn) / 0.16), arc = [];
      for (let i = 1; i <= steps; i++) { const t = i / steps, a = from + turn * t, r = r0 + (ring + 1.6 - r0) * Math.min(1, t * 1.6); arc.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      return [...list.slice(0, n), ...arc, [cx + Math.cos(gate) * (ring - 0.9), cy + Math.sin(gate) * (ring - 0.9)]];
    };
    pts = lead(pts);
    pts = lead([...pts].reverse()).reverse();
  }
  return pts;
}

/** Über die gebrochene Brücke führt kein Weg mehr: Er endet zu beiden Seiten an der Bruchkante. */
export function breakBridge(way) {
  const { at: [cx, cy], broken: [x0, x1] } = SITES.Osgiliath, over = ([x, y]) => x > x0 && x < x1 && Math.abs(y - cy) < 5, cut = (a, b, x) => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1)];
  const parts = [[]];
  way.pts.forEach((p, i) => {
    const q = way.pts[i - 1], near = q && Math.abs(p[1] - cy) < 5 && Math.abs(p[0] - cx) < 12, jump = near && !over(q) && !over(p) && (q[0] - cx) * (p[0] - cx) < 0;
    if (q && (jump || over(p) !== over(q))) {
      if (!over(q)) parts.at(-1).push(cut(q, p, q[0] < cx ? x0 : x1));
      if (!over(p)) parts.push([cut(q, p, p[0] < cx ? x0 : x1)]);
    }
    if (!over(p)) parts.at(-1).push(p);
  });
  return parts.length === 1 && parts[0].length === way.pts.length ? [way] : parts.filter((l) => l.length > 1).map((pts) => ({ ...way, pts }));
}

/** Große Bäume, Ruinen und Meilensteine wären neben einem Ort im wahren Maßstab Riesen. */
export const besideSite = (x, y) => Object.values(SITES).some(({ at, clear }) => clear && Math.hypot(x - at[0], y - at[1]) < clear);

/** Vor Osgiliath läuft der Wall der Rammas unter der Straße, am Harlond über den Kai: Dort setzt er aus. */
export function wallBesideRoad(way, ways) {
  if (way.props.kind !== "fort_wall") return [way];
  const main = ways.filter((w) => w.props.kind === "haupt"), under = ([x, y]) => (x > 4104 && x < 4128 && y > 1892.2) || x > 4112 && x < 4127 && y > 1862 && y < 1892 && main.some((w) => w.pts.some(([a, b]) => Math.hypot(a - x, b - y) < 1.3));
  const parts = [[]];
  for (const p of way.pts) if (!under(p)) parts.at(-1).push(p); else if (parts.at(-1).length) parts.push([]);
  const long = (l) => l.length > 1 && (l.length === way.pts.length || l.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - l[i][0], y - l[i][1]), 0) > 4);
  return parts.filter(long).map((pts) => (pts.length === way.pts.length ? way : { ...way, pts }));
}
