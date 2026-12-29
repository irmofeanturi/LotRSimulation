/**
 * Bodenwellen der Ebenen (swell.js): sanfte Rücken und Mulden aus wellen.py, je 4 Daten-Pixel ein Wert. Der Shader und
 * die Standorte der Bäume und Häuser rechnen gleich, damit alles auf dem Boden steht.
 */

import { DATA_H, DATA_W } from "./proj.js";

export const SW = DATA_W / 4, SH = DATA_H / 4;
const LIFT = (DATA_W / 2) * (DATA_H / 2), BYTES = SW * SH * 2; // dahinter liegt nur noch das Raster für hires_worker.js

/** Höhen aus gebirge.bin als Uint16 in 1/1000 Daten-Pixeln. front: Ende von allem, was davor liegt. Alte Dateien haben keine Wellen: null. */
export const swellOf = (buf, front) => (buf.byteLength === front + BYTES + LIFT ? new Uint16Array(buf.slice(front, front + BYTES)) : null);
/** Wo die Wellen beginnen, gerechnet aus der Zahl der Kacheln. */
export function frontOf(buf) {
  const n = (DATA_W / 256) * (DATA_H / 256), count = new Int16Array(buf, 0, n).reduce((k, v) => k + (v >= 0), 0);
  return n * 2 + count * 264 * 264 * 2 + (DATA_W / 16) * (DATA_H / 16);
}

/** Höhe an einer Stelle, weich wie im Shader (kubischer B-Spline). */
export function swellAt(a) {
  const at = (i, j) => a[Math.max(0, Math.min(SH - 1, j)) * SW + Math.max(0, Math.min(SW - 1, i))];
  const w = (f) => [(1 - f) ** 3 / 6, (4 - 6 * f * f + 3 * f ** 3) / 6, (1 + 3 * f + 3 * f * f - 3 * f ** 3) / 6, f ** 3 / 6];
  return (x, y) => {
    const u = x / 4 - 0.5, v = y / 4 - 0.5, i = Math.floor(u), j = Math.floor(v), p = w(u - i), q = w(v - j);
    let sum = 0;
    for (let n = 0; n < 4; n++) for (let m = 0; m < 4; m++) sum += p[m] * q[n] * at(i + m - 1, j + n - 1);
    return sum / 1000;
  };
}

export const SWELL_GLSL = `
uniform highp sampler2D u_swellMap;
float swell(vec2 p) {
  vec2 q = p / 4.0 - 0.5, i = floor(q), f = q - i, n = vec2(${SW}.0, ${SH}.0);
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3, a = (i - 0.5 + w1 / g0) / n, b = (i + 1.5 + w3 / g1) / n;
  return g0.y * (g0.x * textureLod(u_swellMap, a, 0.0).r + g1.x * textureLod(u_swellMap, vec2(b.x, a.y), 0.0).r) + g1.y * (g0.x * textureLod(u_swellMap, vec2(a.x, b.y), 0.0).r + g1.x * textureLod(u_swellMap, b, 0.0).r);
}`;
