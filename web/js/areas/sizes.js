/**
 * Maß der Entdeckungen gegen die Orte (sizes.js). Minas Tirith ist etwa zehn Daten-Pixel breit, viele Funde wurden für
 * die flache Karte aber drei- bis fünfmal so groß gezeichnet. Kleines bleibt, wie es ist, Großes wird umso stärker
 * verkleinert, je größer es ist: Die Reihenfolge bleibt erhalten, nichts überragt mehr eine Stadt.
 * Streu (Schafe, Hecken, Totholz) steht neben Höfen und Bäumen aus Körpern und wird deshalb schon ab halber Stadtbreite kleiner.
 * Landschaft (Salzsenken, Spalten, Felsen) darf größer bleiben als Leute, Tiere und Bauten.
 */

const FREE = { from: 12, rest: 0.4 }, MADE = { from: 8, rest: 0.22 }, STREWN = { from: 5, rest: 0.35 };
const NATURE = /^landschaft-|^gebirge-/;
/** Liegt genau in einem Gewässer oder an einem Ufer: Das Maß kommt dort vom Fluss, nicht von uns. */
const BOUND = /quelle|fall|see|bach|bruecke|furt|steg|gletscher|teich|hafen|treibgut|insel|flut|rauros|trockenbett|salzufer|himling|staudamm/;

const size = (d) => (d.scale ?? 1) * Math.max(2 * (d.half ?? 4), 1.5 * ((d.up ?? 6) + (d.down ?? 0)));

/** Derselbe Eintrag im Maß der Karte, Fuß und Mitte bleiben am Ort. */
export function fitted(d, strewn = false) {
  if (BOUND.test(d.id)) return d;
  const { from, rest } = strewn && !d.flat ? STREWN : d.flat || NATURE.test(d.id) ? FREE : MADE, now = size(d);
  return now <= from ? d : { ...d, scale: ((d.scale ?? 1) * (from + (now - from) * rest)) / now };
}
