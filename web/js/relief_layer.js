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
const PEAK = 26;      // höher ragt kein Gipfel, in Daten-Pixeln
const CELL = 16, GW = DATA_W / CELL, GH = DATA_H / CELL; // Raster der Stoffe
const LAYERS = 7;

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
out vec4 o_col;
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
  float steep = length(g), hang = smoothstep(0.25, 0.8, steep), joint = 0.0, top = pow(h / 17.0, 1.1);
  // Ganz nah: Platten und Fugen im Fels, gestreckt den Hang hinab
  vec2 gg = g;
  float stony = smoothstep(4.0, 10.0, u_px) * hang * rough;
  if (stony > 0.01) {
    vec2 q = v_pos * vec2(1.0, 0.62) + (vec2(noise(v_pos * 0.7), noise(v_pos * 0.7 + 50.0)) - 0.5) * 0.8;
    vec3 big = plates(q * 0.8 + 31.0, 0.2), small = plates(q * 2.3 + 77.0, 0.25);
    float close = smoothstep(9.0, 18.0, u_px);
    gg += (big.xy * 0.85 + small.xy * 0.6 * close) * stony;
    joint = (big.z * 0.6 + small.z * 0.4 * close) * stony;
  }
  vec3 n = normalize(vec3(-gg, 1.0));
  float light = dot(n, normalize(vec3(-0.74, -0.18, 0.64)));          // Licht von links, damit die Seiten zum Betrachter lesbar bleiben
  float patches = noise(v_pos / 7.0) * 0.6 + noise(v_pos / 2.3 + 9.0) * 0.4;
  float sunny = smoothstep(0.42, 0.85, light), shade = smoothstep(0.50, -0.05, light); // drei Töne wie bei den gezeichneten Bergen
  vec3 rock = mix(rockD.rgb, rockL.rgb, 0.35 + 0.65 * smoothstep(0.1, 0.6, light) + (patches - 0.5) * 0.25);
  rock = mix(rock, vein.rgb * (0.85 + 0.3 * patches), smoothstep(0.12, -0.12, noise(v_pos / 19.0 + 60.0) * 0.6 + noise(v_pos / 5.0 + 13.0) * 0.4 - 0.12 - vein.a * 0.66) * step(0.004, vein.a) * 0.85);
  vec3 col = mix(scree.rgb, rock, smoothstep(0.12, 0.5, steep + max(ridge, 0.0) * 0.9 + top * 0.5 + (patches - 0.5) * 0.3));
  float green = smoothstep(0.08, -0.08, top + max(ridge, 0.0) * 0.10 + (max(steep, 0.6) - 0.7) * 0.12 - meadow + (patches - 0.5) * 0.16);
  col = mix(col, grass.rgb * (0.90 + 0.2 * patches), green * smoothstep(0.0, 0.06, meadow));
  float trees = smoothstep(0.06, -0.06, top - meadow * 0.8 + ridge * 0.08) * smoothstep(0.42, 0.62, noise(v_pos / 13.0 + 3.0) * 0.6 + noise(v_pos / 2.0) * 0.4 + dense * 0.5 - 0.25) * smoothstep(0.0, 0.08, dense);
  col = mix(col, wood.rgb * (0.75 + 0.5 * noise(v_pos * 1.3)), trees * 0.75);
  float snow = smoothstep(-0.06, 0.06, top - snowLine + (patches - 0.5) * 0.30 + (noise(vec2(v_pos.x * 0.9, v_pos.y * 0.3)) - 0.5) * 0.18 + clamp(-ridge, -0.6, 1.0) * 0.07 - max(steep - 1.1, 0.0) * 0.10 + 0.05) * step(snowLine, 0.985);
  col = mix(col, u_snow, snow);
  // Rippen und Runsen, die den Hang hinablaufen: hell und dunkel innerhalb einer Flanke, wie von Hand schraffiert
  vec2 dir = g / max(steep, 0.05);
  float run = noise(vec2(v_pos.x * 0.85 - v_pos.y * dir.x * 0.5, v_pos.y * 0.13 + 3.0)) * 0.6 + noise(vec2(v_pos.x * 2.1 - v_pos.y * dir.x * 1.2, v_pos.y * 0.3 + 40.0)) * 0.4;
  float ribs = (run - 0.5) * hang * rough * smoothstep(1.2, 3.0, u_px);
  sunny = clamp(sunny + ribs * 1.1, 0.0, 1.0); shade = clamp(shade - ribs * 0.9, 0.0, 1.0);
  col *= 1.0 + ribs * 0.42 * (1.0 - 0.6 * snow);
  // Licht und Schatten. Aus der Nähe heller, sonst werden die Schattenseiten schwarze Flächen
  shade *= mix(1.0, 0.70, smoothstep(3.0, 9.0, u_px));
  vec3 cool = mix(vec3(0.62, 0.66, 0.80), vec3(0.66, 0.60, 0.54), u_paper);
  col = mix(col, mix(col * cool, u_snowShade * 0.92, snow), shade * 0.85);
  col *= 1.0 - 0.30 * shade * (1.0 - 0.55 * snow);
  col = mix(col, col * 0.86 + vec3(1.0, 0.95, 0.84) * 0.14 * mix(1.0, 0.4, u_night), sunny * (1.0 - snow));
  col *= 1.0 - 0.24 * smoothstep(0.1, 1.2, -ridge) * (1.0 - 0.5 * snow); // Rinnen
  col *= 1.0 - 0.25 * joint * (1.0 - snow);
  col = mix(col, vec3(0.86, 0.25, 0.08), ember * smoothstep(0.7, 1.6, -ridge) * hang);
  // Tusche: feine Linie auf den Kämmen und Striche den Schattenhang hinab
  float line = smoothstep(0.55, 1.3, ridge) * smoothstep(0.5, 0.9, steep + 0.4) * smoothstep(0.8, 2.0, u_px);
  float comb = noise(vec2(v_pos.x * 1.9 + v_pos.y * 0.25, v_pos.y * 0.22 + 7.0)), strokes = smoothstep(0.60, 0.72, comb) * shade * smoothstep(1.5, 3.0, u_px) * smoothstep(24.0, 12.0, u_px);
  col = mix(col, u_ink, clamp(line * mix(0.30, 0.55, u_paper) + strokes * mix(0.16, 0.42, u_paper), 0.0, 0.8) * (1.0 - 0.45 * snow));
  float a = smoothstep(0.15, 1.5, h + (patches - 0.5) * 1.1);          // der Fuß läuft in den Boden der Karte aus
  o_col = vec4(clamp(col, 0.0, 1.0) * a, a);
}`;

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
      this.prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(this.prog, s);
      }
      gl.linkProgram(this.prog);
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
      this.height = null;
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
    render(gl) {
      if (!data || appState.layers?.symbols === false) return;
      gl.bindVertexArray(null);
      if (!this.height && !this.upload(gl)) return;
      const style = appState.style, land = this.landOf(gl, style), pal = paletteRow(style, 0);
      const s = cssPxPerDataUnit(map.getZoom()), c = map.getContainer(), px = s * (gl.drawingBufferWidth / c.clientWidth);
      const [cx, cy] = lngLatToData(...map.getCenter().toArray()), hw = c.clientWidth / s / 2, hh = c.clientHeight / s / 2;
      const seen = data.blocks.filter(([x, y]) => x < cx + hw && x + BLOCK > cx - hw && y < cy + hh + PEAK && y + BLOCK > cy - hh);
      if (!seen.length) return;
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
    },
  };
  map.on("style.load", () => {
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
  });
}
