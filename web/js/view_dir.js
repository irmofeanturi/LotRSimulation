/**
 * Blickrichtung (view_dir.js): Die Karte lässt sich drehen. Von Süden gesehen ist alles wie bisher. Aus jeder anderen
 * Richtung rückt das Gelände weiter auf dem Bildschirm nach oben, vordere Berge verdecken hintere, und Zeichnungen
 * drehen sich zum Betrachter. Alle Ebenen fragen hier nach, was auf dem Bildschirm rechts und unten ist.
 */

import { cssPxPerDataUnit, lngLatToData } from "./proj.js";

/** Kosinus und Sinus der Drehung. Rechts auf dem Schirm ist (c, s) in Daten-Pixeln, unten ist (-s, c). */
export const dirOf = (bearing) => { const a = (bearing * Math.PI) / 180; return Math.abs(bearing) < 0.01 ? [1, 0] : [Math.cos(a), Math.sin(a)]; };
/** Daten-Pixel in die gedrehte Ansicht (rechts, unten) und zurück. */
export const turn = ([c, s], x, y) => [x * c + y * s, y * c - x * s];
export const back = ([c, s], u, v) => [u * c - v * s, v * c + u * s];

/** Punkt einer aufrechten Zeichnung, die auf `foot` steht: wo er auf der Karte liegt, wenn sie sich zum Betrachter dreht. */
export const standing = (dir, [fx, fy], x, y) => { const [dx, dy] = back(dir, x - fx, y - fy); return [fx + dx, fy + dy]; };

/** Sichtbarer Ausschnitt: `box` um die Bildmitte in der gedrehten Ansicht, `mid` in Daten-Pixeln, `s` CSS-Pixel je Daten-Pixel. */
export function viewOf(map) {
  const c = map.getContainer(), s = cssPxPerDataUnit(map.getZoom()), mid = lngLatToData(...map.getCenter().toArray()), dir = dirOf(map.getBearing());
  const hw = c.clientWidth / s / 2, hh = c.clientHeight / s / 2, [u, v] = turn(dir, ...mid);
  return { s, mid, dir, hw, hh, box: [u - hw, v - hh, u + hw, v + hh], w: c.clientWidth, h: c.clientHeight };
}

/** GLSL: u_dir gehört dazu. sheet() dreht in die Ansicht, ground() zurück auf die Karte. */
export const DIR_GLSL = `
uniform vec2 u_dir;
vec2 sheet(vec2 p) { return vec2(dot(p, u_dir), p.y * u_dir.x - p.x * u_dir.y); }
vec2 unsheet(vec2 q) { return vec2(q.x * u_dir.x - q.y * u_dir.y, q.y * u_dir.x + q.x * u_dir.y); }`;

/**
 * Steht aus dieser Richtung ein Berg vor einem Ort, senkt er sich, bis man den Ort sieht. spots: [x, y, halbe Breite, Höhe,
 * so weit reicht die Zeichnung nach unten] der Orte, die sonst verdeckt wären (hires_worker.js). Dieselbe Rechnung wie in OPEN_GLSL.
 */
export const OPEN_MAX = 16;
export function opened(spots, [c, s], x, y, h) {
  let low = 99;
  for (const [fx, fy, w, base, down] of spots) {
    const dx = x - fx, dy = y - fy, d = dy * c - dx * s, u = dx * c + dy * s, a = Math.abs(u);
    const niche = 0.45 * w * Math.min(1.6, a / w) ** 2 + 1.1 * Math.sin(u * 0.9 + fx) + 0.6 * Math.sin(u * 2.3 + fy); // runde, raue Nische
    const t = Math.max(d - down - 0.3 * w * Math.max(1 - (a / w) ** 2, 0) - 1.7 * Math.sin(u * 0.55 + fy) - 0.9 * Math.sin(u * 1.4 + fx), 0); // vorn läuft der Hang rund und flach aus
    low = Math.min(low, base + 0.6 + (0.8 * t * t) / (t + 5) + 2.2 * Math.max(niche - d - 3, 0) + 1.1 * Math.max(a - w, 0));
  }
  return low > 60 ? h : h / (1 + (h / low) ** 4) ** 0.25;
}
export const OPEN_GLSL = `
uniform vec4 u_open[${OPEN_MAX}];
uniform float u_down[${OPEN_MAX}];
uniform highp int u_opens;
uniform float u_sink; // 0 bis 1, die Berge sinken und steigen weich
float opened(vec2 p, float h) {
  if (u_opens == 0 || u_sink <= 0.0) return h;
  float low = 99.0;
  for (int i = 0; i < u_opens; i++) {
    vec2 q = sheet(p - u_open[i].xy);
    float w = u_open[i].z, a = min(1.6, abs(q.x) / w);
    float niche = 0.45 * w * a * a + 1.1 * sin(q.x * 0.9 + u_open[i].x) + 0.6 * sin(q.x * 2.3 + u_open[i].y);
    float n = q.x / w, t = max(q.y - u_down[i] - 0.3 * w * max(1.0 - n * n, 0.0) - 1.7 * sin(q.x * 0.55 + u_open[i].y) - 0.9 * sin(q.x * 1.4 + u_open[i].x), 0.0);
    low = min(low, u_open[i].w + 0.6 + 0.8 * t * t / (t + 5.0) + 2.2 * max(niche - q.y - 3.0, 0.0) + 1.1 * max(abs(q.x) - u_open[i].z, 0.0));
  }
  return low > 60.0 ? h : mix(h, h / sqrt(sqrt(1.0 + pow(h / low, 4.0))), u_sink);
}`;

const NAMES = { de: ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"], en: ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"] };
/** Wohin man schaut, in Worten. */
export const facing = (bearing, lang) => NAMES[lang === "en" ? "en" : "de"][((Math.round(bearing / 45) % 8) + 8) % 8];
