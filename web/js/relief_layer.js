/**
 * Gelände der Gebirge (relief_layer.js): schräg von vorn gesehen wie auf Tolkiens Karten. Die Grundfläche bleibt eine
 * Karte, jeder Punkt des Geländes rückt um seine Höhe nach oben, vordere Kämme verdecken hintere (plan oblique relief).
 * Das Höhenmodell mit Kämmen, Seitengraten und Tälern rechnet tools/web_export/export_gebirge.py.
 *
 * Woraus ein Gebirge besteht (Fels, Matten, Wald, Schnee, Schutt), sagt `land` in gebirge/<gebirge>.js. Die Farben
 * kommen aus der Farbtafel der Gegend, gelten also in allen drei Stilen.
 */

import { appState } from "./bus.js";
import { cssPxPerDataUnit, DATA_H, DATA_W, lngLatToData } from "./proj.js";
import { TONE } from "./hires_art.js";
import { NOISE_TEX, noiseTexture } from "./paper_grain.js";
import { landAt } from "./gebirge/index.js";
import { loadRegions, paletteRow, rowNear } from "./regions.js";

const LAYER_ID = "relief", BEFORE_ID = "bank-damp";
const TILE = 256, PAD = 4, SIDE = TILE + 2 * PAD, COLS = DATA_W / TILE, ROWS = DATA_H / TILE; // Kacheln des Höhenmodells
const BLOCK = 64;     // so viele Daten-Pixel breit ist ein Stück des Gitters
const PEAK = 32;      // höher ragt kein Gipfel, in Daten-Pixeln
const CELL = 16, GW = DATA_W / CELL, GH = DATA_H / CELL; // Raster der Stoffe
const LAYERS = 7;
const MIST = { farbe: [0.80, 0.80, 0.74], papier: [0.88, 0.78, 0.60], nacht: [0.30, 0.35, 0.43] }; // Dunst zwischen den Bergen

const HEIGHT = `
uniform highp sampler2DArray u_height;
uniform float u_lod;
uniform float u_px;
flat ${"IO"} vec3 v_tile; // linke obere Ecke der Kachel, Lage
float bump(vec2 p) { return textureLod(u_height, vec3((p - v_tile.xy + ${PAD}.0) / ${SIDE}.0, v_tile.z), u_lod).r; }
// Weich zwischen den Stützstellen (kubisch aus vier Griffen), sonst sähe man nah dran Dreiecke
float height(vec2 p) {
  if (u_px < 3.0) return bump(p);                                     // von Weitem bleiben die Kämme so scharf wie im Modell
  vec2 q = p - 0.5, i = floor(q), f = q - i;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, a = i - 0.5 + w1 / g0, b = i + 1.5 + w3 / g1;
  return g0.y * (g0.x * bump(a) + g1.x * bump(vec2(b.x, a.y))) + g1.y * (g0.x * bump(vec2(a.x, b.y)) + g1.x * bump(b));
}`;
const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_block; // linke obere Ecke, Lage, frei
uniform vec4 u_box;
uniform float u_n;
out vec2 v_pos;
${HEIGHT.replace("IO", "out")}
void main() {
  vec2 q = vec2(gl_VertexID % (int(u_n) + 1), gl_VertexID / (int(u_n) + 1)) / u_n;
  v_tile = vec3(floor(a_block.xy / ${TILE}.0) * ${TILE}.0, a_block.z);
  v_pos = a_block.xy + q * ${BLOCK}.0;
  vec2 c = (vec2(v_pos.x, v_pos.y - height(v_pos)) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_pos;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo; // Lage am Boden (16 Bit), Höhe
uniform vec4 u_box;
${NOISE_TEX}
${HEIGHT.replace("IO", "in")}
uniform sampler2DArray u_land;
uniform float u_night;
uniform float u_paper;
uniform vec3 u_snow;
uniform vec3 u_snowShade;
uniform vec3 u_ink;
const vec2 DATA = vec2(${DATA_W}.0, ${DATA_H}.0);
vec4 land(int layer) { return texture(u_land, vec3(v_pos / DATA, layer)); }
vec2 cellHash(vec2 c) {
  uvec2 q = uvec2(ivec2(c)) * uvec2(1597334677u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return vec2(n & 0xffffu, n >> 16) / 65535.0;
}
// Gebrochener Fels: unregelmäßige Platten, jede etwas anders geneigt. xy Neigung, z Fuge
vec3 plates(vec2 p, float soft) {
  vec2 ip = floor(p), fp = p - ip, best = vec2(9.0), t0 = vec2(0.0), t1 = vec2(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 o = vec2(i, j), c = cellHash(ip + o), d = o + c * 0.9 - fp;
    float q = dot(d, d);
    if (q < best.x) { best = vec2(q, best.x); t1 = t0; t0 = c.yx; } else if (q < best.y) { best.y = q; t1 = c.yx; }
  }
  float gap = sqrt(best.y) - sqrt(best.x), k = smoothstep(0.0, soft, gap);
  return vec3(mix((t0 + t1) * 0.5, t0, k) - 0.5, 1.0 - smoothstep(0.0, soft * 0.8, gap));
}
void main() {
  float e = max(0.7, 0.8 / u_px);
  float h = height(v_pos);
  if (h < 0.05) discard;
  float l = height(v_pos - vec2(e, 0.0)), r = height(v_pos + vec2(e, 0.0)), u = height(v_pos - vec2(0.0, e)), d = height(v_pos + vec2(0.0, e));
  vec2 g = vec2(r - l, d - u) / (2.0 * e);
  float ridge = (4.0 * h - l - r - u - d) / e;                        // über 0 Kamm, unter 0 Rinne
  vec4 rockL = land(0), rockD = land(1), grass = land(2), wood = land(3), scree = land(4), more = land(5), vein = land(6);
  float snowLine = rockL.a, rough = rockD.a * 2.0, meadow = grass.a, dense = wood.a, ember = more.g, facet = more.b;
  float steep = length(g), hang = smoothstep(0.35, 1.0, steep), joint = 0.0, top = pow(h / 17.0, 1.1);
  vec2 s = vec2(v_pos.x, v_pos.y - h);                                // Lage auf dem Blatt
  // Falllinie auf dem Blatt, in 24 Richtungen gerastet: Striche einer Flanke laufen gleich
  vec2 fall = vec2(-g.x, dot(g, g) - g.y) / max(steep, 0.05);
  float turn = floor(atan(fall.x, max(fall.y, 0.05)) / 0.1309 + 0.5) * 0.1309;
  vec2 down = vec2(sin(turn), cos(turn)), across = vec2(down.y, -down.x);
  float u1 = dot(s, across), v1 = dot(s, down);
  // Ganz nah: Platten und Fugen im Fels
  vec2 gg = g;
  float stony = smoothstep(4.0, 10.0, u_px) * hang * rough;
  if (stony > 0.01) {
    vec2 q = vec2(u1, v1 * 0.45) + (vec2(noise(s * 0.7), noise(s * 0.7 + 50.0)) - 0.5) * 0.7;
    vec3 big = plates(q * 0.7 + 31.0, 0.12), small = plates(q * 2.1 + 77.0, 0.16);
    float close = smoothstep(9.0, 18.0, u_px);
    gg += (big.xy * 1.5 + small.xy * 0.9 * close) * stony * (0.5 + facet);
    joint = (big.z * 0.6 + small.z * 0.4 * close) * stony;
  }
  vec3 n = normalize(vec3(-gg, 0.9));
  float light = dot(n, normalize(vec3(-0.80, 0.20, 0.56)));           // Licht von links: jede Flanke ist klar hell oder dunkel
  float patches = noise(s / 7.0) * 0.6 + noise(s / 2.3 + 9.0) * 0.4;
  float wob = (noise(vec2(u1 * 1.4, v1 * 0.25)) - 0.5) * 0.16 * hang;
  float sunny = smoothstep(0.50, 0.60, light + wob) * hang, shade = smoothstep(0.34, 0.20, light + wob), dark = smoothstep(-0.02, -0.16, light + wob);
  vec3 rock = mix(rockD.rgb, rockL.rgb, 0.80 + (patches - 0.5) * 0.30);
  rock = mix(rock, vein.rgb * (0.85 + 0.3 * patches), smoothstep(0.12, -0.12, noise(s / 19.0 + 60.0) * 0.6 + noise(s / 5.0 + 13.0) * 0.4 - 0.12 - vein.a * 0.66) * step(0.004, vein.a) * 0.85);
  // Matten steigen in Zungen den Hang hinauf, dazwischen fällt der Fels als Sporn herab
  float tongue = (noise(vec2(u1 * 0.55, v1 * 0.10 + 5.0)) - 0.5) * 0.30 + (noise(vec2(u1 * 1.7, v1 * 0.3 + 25.0)) - 0.5) * 0.14;
  tongue = mix((patches - 0.5) * 0.16, tongue, smoothstep(0.35, 0.9, steep)); // im flachen Talgrund gibt es keine Falllinie
  vec3 col = mix(mix(grass.rgb, scree.rgb, 0.35 + 0.65 * hang), rock, smoothstep(0.03, 0.16, top + tongue * 0.6 + hang * 0.06) * smoothstep(0.1, 0.5, steep + top));
  float green = smoothstep(0.03, -0.03, top + max(ridge, 0.0) * 0.05 - meadow * 1.15 + tongue);
  col = mix(col, grass.rgb * (0.90 + 0.2 * patches), green * smoothstep(0.0, 0.06, meadow) * 0.92);
  float trees = smoothstep(0.05, -0.03, top - meadow * 0.8 + tongue) * smoothstep(0.46, 0.58, noise(s / 11.0 + 3.0) * 0.6 + noise(s * vec2(1.6, 0.9)) * 0.4 + dense * 0.5 - 0.25) * smoothstep(0.0, 0.08, dense) * smoothstep(0.25, 0.8, steep);
  col = mix(col, wood.rgb * (0.78 + 0.44 * noise(s * vec2(2.2, 1.1))), trees * 0.7);
  // Schnee: Kappe mit Zungen in den Rinnen, die Rippen bleiben frei
  float snow = smoothstep(-0.03, 0.03, pow(h / 21.0, 1.25) - smoothstep(0.9, 2.2, steep) * 0.11 - snowLine * 0.92 + tongue * 1.3 + clamp(-ridge, -0.4, 0.8) * 0.10) * step(snowLine, 0.985);
  col = mix(col, u_snow, snow);
  // Drei Töne wie mit dem Pinsel gelegt
  vec3 cool = mix(vec3(0.60, 0.63, 0.74), vec3(0.64, 0.57, 0.50), u_paper);
  col = mix(col, mix(col * cool, u_snowShade, snow), shade * 0.88);
  col = mix(col, col * cool, dark * 0.45 * (1.0 - 0.5 * snow));
  col = mix(col, col * 0.84 + vec3(1.0, 0.95, 0.84) * 0.17 * mix(1.0, 0.35, u_night), sunny * (1.0 - snow));
  col *= 1.0 - 0.20 * smoothstep(0.2, 1.4, -ridge) * (1.0 - 0.6 * snow);
  col *= 1.0 - 0.30 * joint * (1.0 - snow);
  col = mix(col, vec3(0.86, 0.25, 0.08), ember * smoothstep(0.5, 1.4, -ridge) * hang);
  // Tusche: Federstriche die Schattenflanke hinab, einzelne im Licht, und ein Zug auf jedem Grat
  float w = clamp(1.7 / u_px, 0.10, 0.55), pitch = max(0.62, 3.6 / u_px);
  float row = u1 / pitch + (noise(s * 0.35) - 0.5) * 1.2, id = floor(row);
  float cut = noise(vec2(id * 7.3, v1 * 0.22)), pen = smoothstep(w / pitch, w / pitch * 0.35, abs(fract(row) - 0.5) * 1.1);
  float strokes = pen * (shade * smoothstep(0.40, 0.55, cut + dark * 0.15) + (1.0 - shade) * (1.0 - sunny) * smoothstep(0.66, 0.74, cut) * 0.7) * hang * smoothstep(1.4, 2.6, u_px) * (1.0 - green * 0.6);
  float line = smoothstep(0.7, 1.5, ridge) * hang * smoothstep(1.0, 2.4, u_px) * smoothstep(0.30, 0.55, noise(s * 0.5 + 80.0) + 0.12);
  col = mix(col, u_ink, clamp(line * mix(0.34, 0.5, u_paper) + strokes * mix(0.34, 0.5, u_paper), 0.0, 0.8) * (1.0 - 0.5 * snow) * mix(1.0, 0.8, u_night));
  float a = smoothstep(0.10, 1.3, h + (patches - 0.5) * 0.9);          // der Fuß läuft in den Boden der Karte aus
  o_col = vec4(clamp(col, 0.0, 1.0) * a, a);
  float at = clamp((v_pos.y - u_box.y) / (u_box.w - u_box.y + ${PEAK}.0), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(h / 32.0, 0.0, 1.0), 1.0);
}`;
/**
 * Bringt das Zwischenbild auf die Karte. Wo ein Berg vor einem anderen steht, springt die Lage am Boden: Dort liegt der
 * Umriss, und der hintere Berg verliert sich nach unten im Dunst.
 */
const SHEET_VS = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;
export const GROUND_AT = `
uniform sampler2D u_geo;
uniform vec4 u_span; // oberer Rand, Spanne in Daten-Pixeln
vec2 groundAt(ivec2 p) { // Lage am Boden, Höhe. Ohne Berg 0, 0
  vec4 t = texelFetch(u_geo, clamp(p, ivec2(0), textureSize(u_geo, 0) - 1), 0);
  return t.a < 0.5 ? vec2(-1e5, 0.0) : vec2(u_span.x + (floor(t.r * 255.0 + 0.5) * 256.0 + floor(t.g * 255.0 + 0.5)) / 65535.0 * u_span.y, t.b * 32.0);
}`;
const SHEET_FS = `#version 300 es
precision highp float;
out vec4 o_col;
uniform sampler2D u_image;
uniform vec3 u_ink;
uniform vec3 u_mist;
uniform float u_px;
uniform float u_line;
${NOISE_TEX}
${GROUND_AT}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 c = texelFetch(u_image, p, 0);
  vec2 me = groundAt(p);
  float fold = 2.5 + 2.0 / u_px, ink = 0.0, mist = 0.0;
  if (me.y > 0.0) {
    int w = int(max(1.0, floor(u_line + 0.5)));
    for (int k = 1; k <= w; k++) for (int i = 0; i < 3; i++) {
      vec2 q = groundAt(p + (i == 0 ? ivec2(0, k) : i == 1 ? ivec2(k, 0) : ivec2(-k, 0)));
      ink = max(ink, smoothstep(fold, fold * 2.0, me.x - q.x) * smoothstep(0.8, 3.0, me.y));
    }
    // Dunst: Steht dicht darunter ein vorderer Berg, wird es hier heller
    for (int k = 1; k <= 7; k++) {
      float d = float(k * k) * 0.16;
      vec2 q = groundAt(p - ivec2(0, int(d * u_px) + 1));
      if (q.x - me.x > 6.0 + d && q.y > 1.5) { mist = 1.0 - float(k - 1) / 7.0; break; }
    }
  }
  // Schlagschatten nach rechts auf den Boden und auf niedrigere Hänge
  float here = me.y > 0.0 ? me.x : u_span.x + (1.0 - gl_FragCoord.y / float(textureSize(u_geo, 0).y)) * (u_span.y - ${PEAK}.0), thrown = 0.0;
  for (int k = 1; k <= 8; k++) {
    float d = float(k) * 1.5;
    vec2 q = groundAt(p + ivec2(-int(d * u_px), int(d * 0.45 * u_px)));
    thrown = max(thrown, smoothstep(0.0, 3.0, q.y - me.y - d * 1.05) * smoothstep(11.0, 5.0, abs(q.x - here)) * (1.0 - float(k) / 12.0));
  }
  thrown *= smoothstep(0.6, 1.5, u_px) * 0.42;
  c = vec4(mix(c.rgb, u_ink * c.a, thrown * 0.7) + u_ink * thrown * (1.0 - c.a) * 0.7, c.a + thrown * (1.0 - c.a) * 0.7);
  float press = 0.55 + 0.6 * noise(gl_FragCoord.xy / 34.0);
  c.rgb = mix(c.rgb, u_mist * c.a, mist * mist * 0.42);
  c.rgb = mix(c.rgb, u_ink * c.a, clamp(ink * press, 0.0, 1.0) * 0.86 * smoothstep(0.7, 1.6, u_px));
  o_col = c;
}`;
/** Für hires_layer.js: Zwischenbild mit der Lage des Geländes, damit ein Berg verdeckt, was hinter ihm steht. */
export const terrain = { geo: null, image: null, span: [0, 1], ready: false };

const rgbOf = (css) => (css[0] === "#" ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16)) : css.match(/[\d.]+/g).slice(0, 3).map(Number));

/** Raster der Stoffe eines Stils, eine Lage je Stoff. Zwischen den Feldern blendet die Grafikkarte. */
function landGrid(style) {
  const data = new Uint8Array(GW * GH * 4 * LAYERS), palettes = new Map();
  const colors = (row) => { if (!palettes.has(row)) palettes.set(row, paletteRow(style, row)); return palettes.get(row); };
  for (let j = 0, o = 0; j < GH; j++) for (let i = 0; i < GW; i++, o += 4) {
    const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL, l = landAt(x, y), pal = colors(rowNear(x, y));
    const mix = ([a, b, t]) => { const p = rgbOf(pal[TONE[a]]), q = rgbOf(pal[TONE[b]]); return p.map((v, k) => v + (q[k] - v) * t); };
    const rows = [[l.rock, l.snow], [l.shade, l.rough / 2], [l.grass, l.meadow], [l.wood, l.forest], [l.scree, l.strata]];
    data.set([...mix(l.vein), l.veins * 255].map((c) => Math.max(0, Math.min(255, Math.round(c)))), 6 * GW * GH * 4 + o);
    rows.forEach(([tones, v], n) => data.set([...mix(tones), v * 255].map((c) => Math.max(0, Math.min(255, Math.round(c)))), n * GW * GH * 4 + o));
    data.set([l.relief / 3, l.ember, l.facet, l.grain / 2].map((c) => Math.max(0, Math.min(255, Math.round(c * 255)))), 5 * GW * GH * 4 + o);
  }
  return data;
}

/** Kacheln des Höhenmodells, dazu die Stücke des Gitters mit Bergen, von Nord nach Süd: Hinteres zuerst. */
async function reliefData() {
  const res = await fetch("/data/gebirge.bin");
  if (!res.ok) throw new Error(`HTTP ${res.status}. Abhilfe: tools/web_export/export_gebirge.py`);
  const buf = await res.arrayBuffer(), nr = new Int16Array(buf, 0, COLS * ROWS), count = nr.reduce((n, v) => n + (v >= 0), 0);
  const raw = new Uint16Array(buf, COLS * ROWS * 2, count * SIDE * SIDE), height = new Float32Array(raw.length), blocks = [];
  for (let o = 0; o < raw.length; o += SIDE) for (let i = 0, v = 0; i < SIDE; i++) { v = (v + raw[o + i]) & 0xffff; height[o + i] = v / 1000; }
  const per = TILE / BLOCK;
  for (let j = 0; j < ROWS * per; j++) for (let i = 0; i < COLS * per; i++) {
    const t = nr[Math.floor(j / per) * COLS + Math.floor(i / per)];
    if (t < 0) continue;
    const x0 = PAD + (i % per) * BLOCK, y0 = PAD + (j % per) * BLOCK;
    let any = false;
    for (let y = y0; !any && y <= y0 + BLOCK; y += 2) for (let x = x0; !any && x <= x0 + BLOCK; x += 2) any = height[t * SIDE * SIDE + y * SIDE + x] > 0.05;
    if (any) blocks.push([i * BLOCK, j * BLOCK, t]);
  }
  return { height, count, blocks };
}

function texture(gl, unit, wrap = gl.CLAMP_TO_EDGE) {
  const tex = gl.createTexture(), target = gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, side, wrap);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, f, gl.LINEAR);
  return tex;
}

/** Kleinere Stufen selbst gerechnet: Der Rand halbiert sich mit, und kein Browser braucht dafür eine Erweiterung. */
function halve(src, side, count) {
  const s = side / 2, out = new Float32Array(s * s * count);
  for (let t = 0, o = 0; t < count; t++) for (let y = 0; y < s; y++) for (let x = 0; x < s; x++, o++) {
    const p = t * side * side + y * 2 * side + x * 2;
    out[o] = (src[p] + src[p + 1] + src[p + side] + src[p + side + 1]) / 4;
  }
  return out;
}

export function initReliefLayer(map) {
  let data = null;
  Promise.all([reliefData(), loadRegions()]).then(([d]) => { data = d; appState.relief = true; map.triggerRepaint(); })
    .catch((err) => console.warn("[relief_layer] Gebirge bleiben gezeichnet:", err.message));
  const layer = {
    id: LAYER_ID, type: "custom", renderingMode: "2d",
    onAdd(_map, gl) {
      const program = (vs, fs) => {
        const prog = gl.createProgram();
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
          const s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
          gl.attachShader(prog, s);
        }
        gl.linkProgram(prog);
        return prog;
      };
      this.prog = program(VS, FS);
      this.sheet = program(SHEET_VS, SHEET_FS);
      this.su = Object.fromEntries(["u_image", "u_geo", "u_noise", "u_span", "u_ink", "u_mist", "u_px", "u_line"].map((k) => [k, gl.getUniformLocation(this.sheet, k)]));
      this.empty = gl.createVertexArray();
      this.buffer = null;
      this.u = Object.fromEntries(["u_box", "u_n", "u_px", "u_lod", "u_noise", "u_height", "u_land", "u_night", "u_paper", "u_snow", "u_snowShade", "u_ink"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      this.blocks = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.blocks);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(0, 1);
      gl.bindVertexArray(null);
      this.noise = noiseTexture(gl);
      this.lands = {}; this.meshes = {};
    },
    onRemove(_map, gl) {
      gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog); gl.deleteBuffer(this.blocks);
      for (const m of Object.values(this.meshes)) gl.deleteBuffer(m);
      for (const t of [this.noise, this.height, ...Object.values(this.lands)]) gl.deleteTexture(t);
      gl.deleteProgram(this.sheet); gl.deleteVertexArray(this.empty);
      this.drop(gl);
      this.height = null;
    },
    drop(gl) {
      if (this.buffer) { gl.deleteFramebuffer(this.buffer.fb); gl.deleteTexture(this.buffer.image); gl.deleteTexture(this.buffer.geo); }
      this.buffer = terrain.geo = terrain.image = null;
      terrain.ready = false;
    },
    /** Zwischenbild in der Größe der Leinwand: Farbe und Lage. */
    target(gl) {
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      if (this.buffer?.w === w && this.buffer.h === h) return this.buffer;
      this.drop(gl);
      const make = () => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
        for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST);
        for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
        return t;
      };
      const b = this.buffer = { w, h, image: make(), geo: make(), fb: gl.createFramebuffer() };
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.image, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, b.geo, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      Object.assign(terrain, { geo: b.geo, image: b.image });
      return b;
    },
    upload(gl) {
      const target = gl.TEXTURE_2D_ARRAY, most = gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS);
      if (data.count > most) { console.warn(`[relief_layer] Grafikkarte kann nur ${most} Kacheln, gebraucht ${data.count}: Karte ohne Gelände`); data = null; appState.relief = false; return false; }
      this.height = texture(gl, 0);
      gl.texStorage3D(target, 4, gl.R16F, SIDE, SIDE, data.count);
      for (let level = 0, a = data.height, side = SIDE; level < 4; level++) {
        gl.texSubImage3D(target, level, 0, 0, 0, side, side, data.count, gl.RED, gl.FLOAT, a);
        if (level < 3) { a = halve(a, side, data.count); side /= 2; }
      }
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      data.height = null; // liegt jetzt auf der Grafikkarte
      return true;
    },
    landOf(gl, style) {
      if (!this.lands[style]) {
        this.lands[style] = texture(gl, 2);
        gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, GW, GH, LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, landGrid(style));
      }
      return this.lands[style];
    },
    /** Gitter mit n mal n Feldern, Reihe für Reihe von Nord nach Süd. */
    mesh(gl, n) {
      if (!this.meshes[n]) {
        const a = new Uint16Array(n * n * 6);
        for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = y * (n + 1) + x; for (const v of [p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1]) a[o++] = v; }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[n] = gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[n]);
    },
    prerender(gl) {
      terrain.ready = false;
      if (!data || appState.layers?.symbols === false) return;
      gl.bindVertexArray(null);
      if (!this.height && !this.upload(gl)) return;
      const style = appState.style, land = this.landOf(gl, style), pal = paletteRow(style, 0);
      const s = cssPxPerDataUnit(map.getZoom()), c = map.getContainer(), px = s * (gl.drawingBufferWidth / c.clientWidth);
      const [cx, cy] = lngLatToData(...map.getCenter().toArray()), hw = c.clientWidth / s / 2, hh = c.clientHeight / s / 2;
      const seen = data.blocks.filter(([x, y]) => x < cx + hw && x + BLOCK > cx - hw && y < cy + hh + PEAK && y + BLOCK > cy - hh);
      if (!seen.length) return;
      const b = this.target(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.viewport(0, 0, b.w, b.h);
      gl.disable(gl.SCISSOR_TEST);
      gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const n = s > 4 ? 128 : s > 1.5 ? 64 : s > 0.7 ? 32 : 16; // Felder je Stück, auf dem Bildschirm etwa gleich fein
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      this.mesh(gl, n);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.blocks);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(seen.flat()), gl.STREAM_DRAW);
      gl.uniform4f(this.u.u_box, cx - hw, cy - hh, cx + hw, cy + hh);
      gl.uniform1f(this.u.u_n, n);
      gl.uniform1f(this.u.u_px, px);
      gl.uniform1f(this.u.u_lod, Math.max(0, Math.min(3, Math.log2(0.9 / px))));
      gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
      gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
      gl.uniform3fv(this.u.u_snow, rgbOf(pal[TONE.SNOW]).map((v) => v / 255));
      gl.uniform3fv(this.u.u_ink, rgbOf(pal[TONE.INK]).map((v) => v / 255));
      gl.uniform3fv(this.u.u_snowShade, rgbOf(pal[TONE.SNOW_S]).map((v) => v / 255));
      [[this.height, gl.TEXTURE_2D_ARRAY, "u_height"], [this.noise, gl.TEXTURE_2D, "u_noise"], [land, gl.TEXTURE_2D_ARRAY, "u_land"]].forEach(([tex, target, name], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(target, tex);
        gl.uniform1i(this.u[name], i);
      });
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElementsInstanced(gl.TRIANGLES, n * n * 6, gl.UNSIGNED_SHORT, 0, seen.length);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      Object.assign(terrain, { span: [cy - hh, 2 * hh + PEAK], px, ready: true });
    },
    render(gl) {
      if (!terrain.ready) return;
      const pal = paletteRow(appState.style, 0), rgb = (t) => rgbOf(pal[t]).map((v) => v / 255);
      gl.useProgram(this.sheet);
      gl.bindVertexArray(this.empty);
      [[terrain.image, "u_image"], [terrain.geo, "u_geo"], [this.noise, "u_noise"]].forEach(([tex, name], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(this.su[name], i);
      });
      gl.uniform4f(this.su.u_span, ...terrain.span, 0, 0);
      gl.uniform3fv(this.su.u_ink, rgb(TONE.INK));
      gl.uniform3fv(this.su.u_mist, MIST[appState.style] ?? MIST.farbe);
      gl.uniform1f(this.su.u_px, terrain.px);
      gl.uniform1f(this.su.u_line, Math.min(3, 0.7 + terrain.px * 0.12) * Math.max(1, gl.drawingBufferWidth / map.getContainer().clientWidth) * 0.75);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
  };
  map.on("style.load", () => {
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
  });
}
