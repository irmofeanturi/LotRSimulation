/**
 * Wahrzeichen in der Ferne (far_marks.js). In der Übersicht steht je Region ein Ort größer da, als er ist. Beim Hineinzoomen
 * wächst die Karte an ihm vorbei: Auf dem Bildschirm bleibt er etwa gleich groß, bis ab FULL_ZOOM alles im wahren Maßstab steht.
 * Bild (map_styles.js), Zeichnung (hires_layer.js), Körper (solid_layer.js) und Name (overlay_fx.js) rechnen mit demselben Faktor
 * und wachsen um denselben Punkt, den Fuß. Deshalb gibt es keinen Sprung. Reine Zahlen, auch für hires_worker.js.
 */

const FULL_ZOOM = 7.25, FAR_ZOOM = 4.95, SPAN = FULL_ZOOM - FAR_ZOOM; // 5x und 1x bei üblicher Fensterbreite
const MOST = 1.1;   // weiter draußen als 1x wächst es nur noch wenig
export const MAX_GROW = 2 ** SPAN; // mehr, und das Wahrzeichen würde beim Hineinzoomen auf dem Bildschirm kleiner
const UNIT = 0.43;  // Bildschirm-Pixel je Daten-Pixel bei FAR_ZOOM
const CLEAR = 0.85; // so viel der halben Breite bleibt frei von Bäumen und Häusern

/** So groß stehen die Orte bei 1x da, in Bildschirm-Pixeln. Je Region eines, zwei bis drei, wo die Handlung spielt. */
const SIZE = {
  "Minas Tirith": 46, "Barad-dûr": 48, "Hobbiton": 42, "Grey Havens": 52, "Rivendell": 48, "Caras Galadhon": 48, "Isengard": 46, "Edoras": 44,
  "Helm's Deep": 42, "Black Gate": 46, "Minas Morgul": 46, "Dol Guldur": 46, "Elvenking's Halls": 42, "Dale": 42, "Bree": 36,
  "Dol Amroth": 44, "Umbar": 44, "Carn Dûm": 44, "West Gate": 34, "Argonath": 36,
};

/** Gegenden ohne Stadt zeigen eine Entdeckung, die für sie steht: Kennung und Größe bei 1x. */
export const FIGURES = { "mordor-mumak": 44, "rohan-herde": 46 };
/** Rohans Pferde: dieselbe Zeichnung wie die Wildpferde der Ostebene, auf einer freien Weide. */
export const HERD = { id: "rohan-herde", like: "landschaft-ostebene-wildpferde", x: 3868, y: 1556 };
const share = (zoom) => Math.max(0, Math.min(MOST, (FULL_ZOOM - zoom) / SPAN));
/** Vergrößerung bei dieser Zoomstufe. grow ist die Vergrößerung bei 1x. */
export const growAt = (grow, zoom) => (grow > 1 ? grow ** share(zoom) : 1);
/** Dasselbe als Ausdruck für die Karte, an einer festen Stützstelle. */
export const growExpr = (zoom) => ["^", ["get", "grow"], share(zoom)];
/** Vergrößerung bei 1x für einen Ort mit dieser Breite und Höhe in Daten-Pixeln, 1 für alle anderen. */
export const growOf = (name, wide, high) => (SIZE[name] ? Math.max(1, Math.min(MAX_GROW, SIZE[name] / UNIT / Math.max(wide, high))) : 1);
export const figureGrow = (size, wide, high) => Math.max(1, Math.min(MAX_GROW, size / UNIT / Math.max(wide, high)));
export const clearOf = (wide) => (wide / 2) * CLEAR;
/** Bis zu dieser Zoomstufe steht ein Wahrzeichen über (x, y). marks: { x, y, grow, r }. 0: nie. */
export function hiddenUntil(marks, x, y) {
  let until = 0;
  for (const m of marks) {
    const d = Math.hypot(x - m.x, y - m.y);
    if (m.grow <= 1 || d >= m.r * m.grow ** MOST) continue;
    until = Math.max(until, FULL_ZOOM - SPAN * Math.max(0, Math.log(d / m.r) / Math.log(m.grow)));
  }
  return until;
}
