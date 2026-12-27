/**
 * Gelände der Gebirge (relief_layer.js): Aus dem Höhenmodell (tools/web_export/export_relief.py) werden Kämme, Grate,
 * Täler und Rinnen mit Licht von links oben. Liegt über dem Boden, unter Flüssen, Wegen und allen Zeichnungen, damit
 * Bäche in ihren Tälern laufen und Pässe über die Kämme.
 *
 * Woraus ein Gebirge besteht (Fels, Matten, Wald, Schnee, Schutt), sagt `land` in gebirge/<gebirge>.js. Die Farben
 * kommen aus der Farbtafel der Gegend, gelten also in allen drei Stilen. Mit TERRAIN lässt sich das Gelände formen.
 */

import { appState } from "./bus.js";
import { cssPxPerDataUnit, DATA_H, DATA_W, lngLatToData } from "./proj.js";
import { TONE } from "./hires_art.js";
import { NOISE_TEX, noiseTexture } from "./paper_grain.js";
import { landAt, TERRAIN } from "./gebirge/index.js";
import { loadRegions, paletteRow, rowNear } from "./regions.js";
import { shapeTerrain } from "./relief_shape.js";

const LAYER_ID = "relief", BEFORE_ID = "bank-damp";
const W = 4096, H = 2816, MW = W / 2, MH = H / 2; // Höhe, dann Maske und Höhe über dem Talboden
const CELL = 16, GW = DATA_W / CELL, GH = DATA_H / CELL; // Raster der Stoffe
const LAYERS = 7;
const UNIT = 1 / 4096; // Höheneinheit im Shader

const VS = `#version 300 es
uniform vec4 u_box;
out vec2 v_pos;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  v_pos = mix(u_box.xy, u_box.zw, q);
  gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_pos;
out vec4 o_col;
${NOISE_TEX}
uniform sampler2D u_height;
uniform sampler2D u_mask;
uniform sampler2DArray u_land;
uniform float u_px;
uniform float u_lod;
uniform float u_night;
uniform float u_paper;
uniform vec3 u_snow;
uniform vec3 u_snowShade;
uniform vec3 u_ink;
const vec2 SIZE = vec2(${W}.0, ${H}.0);
const vec2 DATA = vec2(${DATA_W}.0, ${DATA_H}.0);
// Weich zwischen den Stützstellen (kubisch aus vier Griffen), sonst sähe man nah dran Dreiecke
float height(vec2 p) {
  float s = exp2(floor(u_lod));
  vec2 size = SIZE / s, q = p / DATA * size - 0.5, i = floor(q), f = q - i;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (i - 0.5 + w1 / g0) / size, b = (i + 1.5 + w3 / g1) / size;
  float l = floor(u_lod);
  return g0.y * (g0.x * textureLod(u_height, a, l).r + g1.x * textureLod(u_height, vec2(b.x, a.y), l).r)
       + g1.y * (g0.x * textureLod(u_height, vec2(a.x, b.y), l).r + g1.x * textureLod(u_height, b, l).r);
}
vec2 cellHash(vec2 c) { // gerechnet statt nachgeschlagen, spart je Bildpunkt über hundert Griffe in die Textur
  uvec2 q = uvec2(ivec2(c)) * uvec2(1597334677u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return vec2(n & 0xffffu, n >> 16) / 65535.0;
}
// Gebrochener Fels: unregelmäßige Platten, jede etwas anders geneigt. xy Neigung, z Fuge zwischen zwei Platten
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
// Rinnen, die dem Gefälle folgen: x Höhe, yz Ableitung. dir steht quer zum Hang.
vec3 gully(vec2 p, vec2 dir, float facet) {
  vec2 ip = floor(p + 0.5), fp = p - ip;                              // Reichweite 1.15 bleibt in den neun Feldern, also keine Nähte
  vec3 v = vec3(0.0); float sum = 1e-4;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 o = vec2(i, j), h = cellHash(ip - o) - 0.5, pp = fp + o - h * 0.7;
    float d = dot(pp, pp), k = max(0.0, 1.0 - d / 1.3225), w = k * k * k, a = dot(pp, dir) * 6.2832;
    sum += w;
    float s = sin(a);
    v += vec3(cos(a), -mix(s, clamp(s * 3.0, -0.8, 0.8), facet) * dir) * w; // facet: ebene Platten mit Kanten statt weicher Falten
  }
  return v / sum;
}
vec4 land(int layer) { return texture(u_land, vec3(v_pos / DATA, layer)); }
void main() {
  vec2 mr = texture(u_mask, v_pos / DATA).rg;
  if (mr.x < 0.004) discard;
  float e = max(0.9, 1.1 / u_px);
  float h = height(v_pos), hx = height(v_pos + vec2(e, 0.0)), hy = height(v_pos + vec2(0.0, e));
  vec4 rockL = land(0), rockD = land(1), grass = land(2), wood = land(3), scree = land(4), more = land(5);
  float snowLine = rockL.a, rough = rockD.a * 2.0, meadow = grass.a, dense = wood.a, strata = scree.a, up = more.r * 3.0, ember = more.g, facet = more.b;
  vec2 g = vec2(hx - h, hy - h) / e * 4.6 * up;                       // Gefälle, überhöht
  float rel = mr.y, steep = length(g), hang = smoothstep(0.08, 0.55, steep);
  // Feiner als das Höhenmodell: Grate und Rinnen quer zum Hang, je näher, desto kleiner
  float amp = rough * (0.25 + 0.75 * hang), fine = 0.0, near = 0.0, lines = 0.0;
  vec2 gg = g, form = g;                                              // form: Hang und große Rippen, sie allein werfen den Schatten
  float cell = 13.0, grain = more.a * 2.0 - 1.0;                       // cell muss überall gleich sein, sonst verzieht sich das Muster zu Streifen
  for (int i = 0; i < 4; i++) {
    float seen = smoothstep(2.5, 8.0, cell * u_px);
    if (seen <= 0.0) break;
    float turn = (noise(v_pos / (cell * 1.7) + float(i) * 31.0) - 0.5) * 1.9, ct = cos(turn), st = sin(turn); // Grate laufen nie schnurgerade
    vec2 flow = mix(g, gg, i < 2 ? 1.0 : 0.3);                         // Feines folgt dem Hang, nicht den Rinnen davor, sonst entstehen Schlieren
    vec2 dir = mat2(ct, st, -st, ct) * vec2(-flow.y, flow.x) / max(length(flow), 0.12) * (0.62 + 0.76 * noise(v_pos / (cell * 2.6) + 77.0));
    float own = 0.25 + 1.5 * noise(v_pos / (cell * 2.1) + float(i) * 53.0) * noise(v_pos / (cell * 4.3) + 9.0) * 1.6; // mal kräftig, mal glatt
    vec3 r = gully(v_pos / cell + float(i) * 17.3, dir, facet);
    own *= clamp(1.0 + grain * (i < 2 ? 1.0 : -0.9), 0.3, 1.8);            // grain: über 1 große Rippen, darunter kleinteilig
    gg += r.yz * amp * own * seen * 0.95;
    fine += r.x * amp * own * seen * 0.5;
    if (i < 2) form = gg;
    if (i > 2) near += r.x * seen;
    float wide = cell * u_px;                                          // Federstriche den Hang hinab, immer etwa gleich fein auf dem Bildschirm
    lines = max(lines, smoothstep(-0.55, -0.9, r.x) * smoothstep(5.0, 9.0, wide) * smoothstep(34.0, 18.0, wide) * smoothstep(0.35, 0.65, own * 0.6));
    cell *= 0.52; amp *= i > 1 ? 0.52 : 0.74;                         // ganz fein nur leise, sonst wird Fels zu Fell
  }
  // Blöcke und Kanten im Fels, erst nah zu sehen
  vec2 q = v_pos + (vec2(noise(v_pos * 0.9), noise(v_pos * 0.9 + 50.0)) - 0.5) * 1.6;
  float stony = smoothstep(5.0, 14.0, u_px) * hang * rough;
  float joint = 0.0;
  if (stony > 0.01) {
    vec3 big = plates(q * 0.34 + 5.0, 0.22), mid = plates(q * 0.95 + 31.0, 0.2), tiny = plates(q * 2.7 + 77.0, 0.25);
    float mids = smoothstep(6.0, 12.0, u_px), closer = smoothstep(11.0, 20.0, u_px);
    gg += (big.xy * 1.2 + mid.xy * 1.15 * mids + tiny.xy * 0.95 * closer) * stony;
    joint = (big.z * 0.6 + mid.z * 0.6 * mids + tiny.z * 0.35 * closer) * stony * (0.35 + 0.65 * noise(q / 3.0 + 21.0));
  }
  vec3 n = normalize(vec3(-gg, 1.0));
  const vec3 SUN = vec3(-0.577, -0.577, 0.577);
  float light = dot(n, SUN) / 0.577;                                  // 1 = ebene Fläche
  float close = smoothstep(4.0, 12.0, u_px), broad = dot(normalize(vec3(-mix(g, form, mix(1.0, 0.6, close)), 1.0)), SUN) / 0.577, detail = light - broad;
  light = broad + detail * mix(1.0, 0.34, close);                     // nah dran zeichnen Kanten nur noch im Schatten, statt ihn zu zerreißen
  float slope = 1.0 - normalize(vec3(-mix(g, gg, 0.35), 1.0)).z;
  float patches = noise(v_pos / 7.0) * 0.6 + noise(v_pos / 2.3 + 9.0) * 0.4;
  float top = rel + fine * 0.10;                                      // Rinnen liegen tiefer als Grate
  // Stoffe: Fels, wo es steil ist, Schutt darunter, Matten und Wald in den Tälern, Schnee oben
  vec3 rock = mix(rockD.rgb, rockL.rgb, clamp(0.5 + (patches - 0.5) * 0.8 + fine * 0.45, 0.0, 1.0));
  vec4 vein = land(6);
  rock = mix(rock, vein.rgb * (0.85 + 0.3 * patches), smoothstep(0.12, -0.12, noise(v_pos / 19.0 + 60.0) * 0.6 + noise(v_pos / 5.0 + 13.0) * 0.4 - 0.12 - vein.a * 0.66) * step(0.004, vein.a) * 0.85);
  float bend = h * 9.0 + noise(v_pos / 11.0) * 2.0;
  rock *= 1.0 - strata * 0.3 * (1.0 - 0.7 * smoothstep(7.0, 14.0, u_px)) * smoothstep(0.55, 0.95, abs(fract(bend) - 0.5) * 2.0) * hang;
  vec3 col = mix(scree.rgb, rock, smoothstep(0.03, 0.16, slope + (patches - 0.5) * 0.08));
  float green = smoothstep(0.09, -0.07, top + slope * 0.30 - meadow + (patches - 0.5) * 0.14);
  col = mix(col, grass.rgb * (0.90 + 0.2 * patches), green * smoothstep(0.0, 0.06, meadow));
  float trees = smoothstep(0.05, -0.05, top - meadow * 0.8) * smoothstep(0.42, 0.62, noise(v_pos / 13.0 + 3.0) * 0.75 + noise(v_pos / 4.0) * 0.25 + dense * 0.5 - 0.25) * smoothstep(0.0, 0.08, dense) * (1.0 - smoothstep(0.3, 0.5, slope));
  col = mix(col, wood.rgb * (0.72 + 0.6 * noise(v_pos * 1.3)), trees * 0.8);
  float snow = smoothstep(-0.03, 0.05, top - snowLine + (patches - 0.5) * 0.10 - slope * 0.42) * step(snowLine, 0.985);
  float shadow = clamp(1.0 - light, -0.8, 1.0);
  col = mix(col, mix(u_snow, u_snowShade, smoothstep(0.0, 0.6, shadow)), snow);
  // Licht: Sonnenseite warm, Schattenseite kühl, Talgrund dunkler
  float lit = max(light - 1.0, 0.0), dark = max(shadow, 0.0);
  float sky = dot(n, normalize(vec3(0.5, -0.45, 0.74)));              // Himmelslicht zeichnet auch die Schattenseite
  float depth = mix(0.66, 0.50, close) * (1.0 - 0.14 * u_paper); // nah dran muss man im Schatten noch Fels sehen
  col *= 1.0 - (depth - 0.38 * depth * snow) * smoothstep(0.0, 1.0, dark);
  col *= mix(1.0, mix(0.72 + 0.46 * sky, 0.60 + 0.62 * sky, close), smoothstep(0.15, 0.7, dark));
  col += (vec3(1.0, 0.95, 0.82) * mix(1.0, 0.4, u_night) - col) * min(lit * 0.62, 0.40);
  col = mix(col, col * vec3(0.88, 0.95, 1.10), smoothstep(0.0, 0.5, dark) * (1.0 - u_paper));
  col *= 1.0 + clamp(detail, -0.6, 0.6) * 0.16 * close;                // Kanten im Licht wie im Schatten gleich lesbar
  col *= 1.0 - 0.22 * joint * (1.0 - snow) * smoothstep(0.03, 0.16, slope);
  col *= 1.0 - 0.20 * smoothstep(0.0, -0.6, fine) + 0.04 * near;
  col = mix(col, vec3(0.86, 0.25, 0.08), ember * smoothstep(0.10, 0.0, abs(fine + 0.55)) * hang);
  // Tusche: Striche auf der Schattenseite, eine dünne Linie auf dem Kamm, wo Licht und Schatten sich treffen
  float ink = lines * smoothstep(0.12, 0.5, shadow) * smoothstep(0.42, 0.62, noise(v_pos * u_px / 46.0)) * (1.0 - 0.6 * snow) * mix(0.3, 0.6, u_paper);
  col = mix(col, u_ink, ink * hang);
  float a = smoothstep(0.03, 0.40, mr.x + (patches - 0.5) * 0.2 + fine * 0.05);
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

async function reliefData() {
  const res = await fetch("/data/relief.bin");
  if (!res.ok) throw new Error(`HTTP ${res.status}. Abhilfe: tools/web_export/export_relief.py`);
  const buf = await res.arrayBuffer(), raw = new Uint16Array(buf, 0, W * H), height = new Float32Array(W * H);
  for (let i = 0; i < raw.length; i++) height[i] = raw[i] * UNIT;
  const a = new Uint8Array(buf, W * H * 2, MW * MH), b = new Uint8Array(buf, W * H * 2 + MW * MH, MW * MH), mask = new Uint8Array(MW * MH * 2);
  for (let i = 0; i < a.length; i++) { mask[i * 2] = a[i]; mask[i * 2 + 1] = b[i]; }
  shapeTerrain({ height, mask, W, H, MW, MH }, TERRAIN);
  return { height, mask };
}

function texture(gl, unit, target, wrap = gl.CLAMP_TO_EDGE) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, side, wrap);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, f, gl.LINEAR);
  return tex;
}

export function initReliefLayer(map) {
  let data = null;
  Promise.all([reliefData(), loadRegions()]).then(([d]) => { data = d; appState.relief = true; map.triggerRepaint(); })
    .catch((err) => console.warn("[relief_layer] Gebirge bleiben flach:", err.message));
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
      this.u = Object.fromEntries(["u_box", "u_px", "u_lod", "u_noise", "u_height", "u_mask", "u_land", "u_night", "u_paper", "u_snow", "u_snowShade", "u_ink"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.vao = gl.createVertexArray();
      this.noise = noiseTexture(gl);
      this.lands = {};
    },
    onRemove(_map, gl) {
      gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog);
      for (const t of [this.noise, this.height, this.mask, ...Object.values(this.lands)]) gl.deleteTexture(t);
      this.height = this.mask = null;
    },
    upload(gl) {
      const full = gl.getExtension("EXT_color_buffer_float") && gl.getExtension("OES_texture_float_linear"); // feinere Stufen, sonst franst es ganz nah aus
      this.mips = Boolean(full || gl.getExtension("EXT_color_buffer_half_float"));
      this.height = texture(gl, 0, gl.TEXTURE_2D);
      gl.texImage2D(gl.TEXTURE_2D, 0, full ? gl.R32F : gl.R16F, W, H, 0, gl.RED, gl.FLOAT, data.height);
      if (this.mips) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); }
      this.mask = texture(gl, 1, gl.TEXTURE_2D);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, MW, MH, 0, gl.RG, gl.UNSIGNED_BYTE, data.mask);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    },
    landOf(gl, style) {
      if (!this.lands[style]) {
        this.lands[style] = texture(gl, 3, gl.TEXTURE_2D_ARRAY);
        gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, GW, GH, LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, landGrid(style));
      }
      return this.lands[style];
    },
    render(gl) {
      if (!data || appState.layers?.symbols === false) return;
      if (!this.height) this.upload(gl);
      const style = appState.style, land = this.landOf(gl, style), pal = paletteRow(style, 0);
      const s = cssPxPerDataUnit(map.getZoom()), c = map.getContainer(), px = s * (gl.drawingBufferWidth / c.clientWidth);
      const [cx, cy] = lngLatToData(...map.getCenter().toArray()), hw = c.clientWidth / s / 2, hh = c.clientHeight / s / 2;
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      gl.uniform4f(this.u.u_box, cx - hw, cy - hh, cx + hw, cy + hh);
      gl.uniform1f(this.u.u_px, px);
      gl.uniform1f(this.u.u_lod, this.mips ? Math.max(0, Math.min(5, Math.log2(0.5 / px))) : 0);
      gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
      gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
      gl.uniform3fv(this.u.u_snow, rgbOf(pal[TONE.SNOW]).map((v) => v / 255));
      gl.uniform3fv(this.u.u_ink, rgbOf(pal[TONE.INK]).map((v) => v / 255));
      gl.uniform3fv(this.u.u_snowShade, rgbOf(pal[TONE.SNOW_S]).map((v) => v / 255));
      [[this.height, gl.TEXTURE_2D, "u_height"], [this.mask, gl.TEXTURE_2D, "u_mask"], [this.noise, gl.TEXTURE_2D, "u_noise"], [land, gl.TEXTURE_2D_ARRAY, "u_land"]].forEach(([tex, target, name], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(target, tex);
        gl.uniform1i(this.u[name], i);
      });
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
  map.on("style.load", () => {
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
  });
}
