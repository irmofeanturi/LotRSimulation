/**
 * Orte, die im Gelände als echte Körper stehen (solid_sites.js). Reine Zahlen ohne Grafikkarte: hires_worker.js lässt dafür die
 * Zeichnung weg, führt die Wege ans Tor und rückt Namen und Entdeckungen mit. Das Modell steht in solid_<ort>.js, eingetragen in
 * solid_layer.js. Winkel im Bogenmaß von Osten über Süden.
 */

const GATE = 0.42; // Das Große Tor schaut nach Osten, etwas zum Harlond hin: Dort kommt die Straße an
const place = ({ at, scale }, r, a, z) => ({ x: at[0] + Math.cos(a) * r * scale, ground: at[1] + Math.sin(a) * r * scale, high: z * scale });

const CITY = { at: [4100.3, 1887.4], scale: 0.37 };
export const SITES = {
  "Minas Tirith": {
    ...CITY, gate: GATE, ring: 8.1, // Halbmesser samt Felsfuß in Daten-Pixeln
    frame: [-10, -9.4, 6.8, 13, -1.7], // Platz der Zeichnung vom Punkt des Ortes aus: links, oben, rechts, unten, Mitte
    finds: { "gondor-weisser-baum": place(CITY, 3.6, GATE, 17.6), "gondor-kraeutergarten": place(CITY, 6.9, GATE + 1.15, 14.9) },
  },
};

/** Wege enden am Tor statt mitten in der Stadt: Was im Ring liegt, fällt weg, von dort führt ein Bogen außen herum. */
export function leadToGate(pts) {
  for (const { at: [cx, cy], gate, ring } of Object.values(SITES)) {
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
