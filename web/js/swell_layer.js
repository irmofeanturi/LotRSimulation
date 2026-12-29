/**
 * Zeichnet die Bodenwellen (swell_layer.js) ins Zwischenbild von relief_layer.js, vor den Bergen. Gemalt werden nur Licht, Schatten
 * und ein paar Federstriche: Die Farbe des Bodens kommt von der Karte darunter. Keine Welle verdeckt etwas, deshalb steht
 * auch nichts in der Lage am Boden (o_geo).
 */

import { DATA_H, DATA_W } from "./proj.js";
import { DIR_GLSL, turn } from "./view_dir.js";
import { NOISE_TEX } from "./paper_grain.js";
import { CAST_GLSL } from "./solid_layer.js";
import { SH, SW, SWELL_GLSL } from "./swell.js";

let floor = null, fresh = false; // Waldboden aus field_sites.js, sobald er gerechnet ist
export const setFloor = (data) => { floor = data; fresh = true; };

const BLOCK = 128, FROM = 1.1; // Breite eines Stücks in Daten-Pixeln; ab so vielen Bildpunkten je Daten-Pixel sieht man die Wellen

const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_block;
uniform vec4 u_box;
uniform float u_n;
${DIR_GLSL}
${SWELL_GLSL}
out vec2 v_pos;
out float v_h;
void main() {
  v_pos = a_block + vec2(gl_VertexID % (int(u_n) + 1), gl_VertexID / (int(u_n) + 1)) / u_n * ${BLOCK}.0;
  v_h = swell(v_pos);
  vec2 c = (sheet(v_pos) - vec2(0.0, v_h) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 v_pos;
in float v_h;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform float u_px;
uniform float u_night;
uniform float u_paper;
uniform vec3 u_ink;
uniform sampler2D u_wood;
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
${SWELL_GLSL}
void main() {
  o_geo = vec4(0.0);
  // Waldboden: dunkel unter den Kronen, der Rand läuft in Zungen und einzelnen Flecken aus
  float wood = texture(u_wood, v_pos / vec2(${DATA_W}.0, ${DATA_H}.0)).r, rag = (noise(v_pos / 2.6 + 40.0) - 0.5) * 0.7 + (noise(v_pos / 0.8 + 90.0) - 0.5) * 0.25 * smoothstep(4.0, 10.0, u_px);
  wood = smoothstep(0.12, 0.75, wood + rag * smoothstep(0.02, 0.3, wood)) * mix(0.56, 0.42, u_paper) * smoothstep(${FROM}, 3.0, u_px);
  vec3 moss = mix(mix(vec3(0.07, 0.13, 0.06), vec3(0.33, 0.24, 0.12), u_paper), vec3(0.01, 0.03, 0.03), u_night) * (0.85 + 0.5 * noise(v_pos / 1.7 + 12.0));
  if (v_h < 0.02 && wood < 0.01) discard;
  const float e = 1.6;
  float r = swell(v_pos + vec2(e, 0.0)), l = swell(v_pos - vec2(e, 0.0)), d = swell(v_pos + vec2(0.0, e)), u = swell(v_pos - vec2(0.0, e));
  vec2 g = vec2(r - l, d - u) / (2.0 * e);
  float steep = length(g), foot = smoothstep(0.02, 0.35, v_h);
  float lit = dot(normalize(vec3(-g * 2.4, 1.0)), normalize(vec3(-0.80, 0.20, 0.56))) - 0.562;       // eben 0, die Sonne steht im Westen
  float wash = noise(v_pos / 5.0 + 3.0) - 0.5;
  float gloom = max(smoothstep(0.02, 0.42, -lit + wash * 0.05), 0.0), gleam = smoothstep(0.02, 0.34, lit + wash * 0.05);
  // Der Rücken im Westen wirft Schatten in die Mulde
  float lee = 0.0;
  for (int k = 1; k <= 3; k++) { float far = float(k) * 5.0; lee = max(lee, smoothstep(0.0, 1.1, textureLod(u_swellMap, (v_pos + vec2(-0.96, 0.24) * far) / vec2(${DATA_W}.0, ${DATA_H}.0), 0.0).r - v_h - far * 0.13)); }
  // Federstriche den Schattenhang hinab, fest auf der Karte
  float way = steep < 0.01 ? 0.0 : floor(atan(-g.x, -g.y) / 0.2618 + 0.5) * 0.2618;
  vec2 down = vec2(sin(way), cos(way)), across = vec2(down.y, -down.x);
  float gap = max(0.85, 5.0 / u_px), lane = dot(v_pos, across) / gap + (noise(v_pos * 0.4) - 0.5) * 0.9, thin = clamp(1.2 / u_px, 0.05, 0.4) / gap;
  float pen = smoothstep(thin, thin * 0.3, abs(fract(lane) - 0.5)) * smoothstep(0.54, 0.68, noise(vec2(floor(lane) * 7.3, dot(v_pos, down) * 0.35)) + gloom * 0.16) * smoothstep(0.12, 0.24, steep) * smoothstep(0.1, 0.5, gloom) * smoothstep(3.0, 6.0, u_px);
  float dark = max(max(gloom, lee * 0.45) * mix(mix(0.40, 0.46, u_paper), 0.60, u_night) * foot, pen * 0.36 * foot), thrown = castAt(vec3(v_pos, v_h)) * 0.42;
  float light = gleam * mix(mix(0.34, 0.40, u_paper), 0.12, u_night) * foot * (1.0 - lee), show = smoothstep(${FROM}, 2.6, u_px);
  vec3 tint = mix(mix(vec3(0.17, 0.20, 0.13), vec3(0.34, 0.21, 0.10), u_paper), vec3(0.02, 0.03, 0.07), u_night), sun = mix(vec3(1.0, 0.95, 0.66), vec3(0.62, 0.72, 0.86), u_night);
  dark = max(dark, thrown) * show; light *= show * (1.0 - dark);
  vec4 lay = vec4(mix(tint, u_ink, clamp(pen + thrown, 0.0, 1.0)) * dark + sun * light, dark + light);
  o_col = lay + vec4(moss, 1.0) * wood * (1.0 - lay.a);
}`;

export class SwellPainter {
  constructor(gl, program) {
    this.prog = program(VS, FS);
    this.u = Object.fromEntries(["u_box", "u_dir", "u_n", "u_px", "u_night", "u_paper", "u_ink", "u_noise", "u_swellMap", "u_wood", "u_casts", "u_castN", "u_castMap"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.at = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.at);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.bindVertexArray(null);
    this.meshes = {};
  }

  /** Einmal: Höhen auf die Grafikkarte und die Liste der Stücke, in denen überhaupt etwas wellt. */
  load(gl, heights) {
    const f = new Float32Array(heights.length);
    for (let i = 0; i < f.length; i++) f[i] = heights[i] / 1000;
    this.map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, SW, SH, 0, gl.RED, gl.FLOAT, f);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.wood = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.wood);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.heights = heights;
    this.list();
  }

  /** Stücke, in denen es etwas zu zeichnen gibt. */
  list() {
    const { heights } = this, per = BLOCK / 4;
    this.blocks = [];
    for (let j = 0; j < DATA_H / BLOCK; j++) for (let i = 0; i < DATA_W / BLOCK; i++) {
      let any = false;
      for (let y = 0; !any && y < per; y++) for (let x = 0; !any && x < per; x++) { const o = (j * per + y) * SW + i * per + x; any = heights[o] > 20 || floor?.[o] > 8; }
      if (any) this.blocks.push([i * BLOCK, j * BLOCK]);
    }
  }

  seen(gl, { box, dir }, px) {
    if (this.blocks && floor && (fresh || !this.floored)) {
      fresh = false; this.floored = true;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.wood);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SW, SH, 0, gl.RED, gl.UNSIGNED_BYTE, floor);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      this.list();
    }
    if (!this.blocks || px < FROM) return [];
    const wide = (BLOCK / 2) * (Math.abs(dir[0]) + Math.abs(dir[1]));
    return this.blocks.filter(([x, y]) => { const [a, b] = turn(dir, x + BLOCK / 2, y + BLOCK / 2); return a < box[2] + wide && a > box[0] - wide && b < box[3] + 8 + wide && b > box[1] - wide; });
  }

  mesh(gl, n) {
    if (!this.meshes[n]) {
      const a = new Uint16Array(n * n * 6);
      for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = y * (n + 1) + x; for (const v of [p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1]) a[o++] = v; }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[n] = gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[n]);
  }

  /** Als Erstes ins leere Bild. Wasser bleibt durch die Schablone des Aufrufers frei. */
  draw(gl, blocks, { box, dir, px, style, noise, ink, solids, near }) {
    const n = px > 8 ? 64 : px > 3 ? 48 : 32;
    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);
    this.mesh(gl, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.at);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(blocks.flat()), gl.STREAM_DRAW);
    gl.uniform4f(this.u.u_box, ...box);
    gl.uniform2f(this.u.u_dir, ...dir);
    gl.uniform1f(this.u.u_n, n);
    gl.uniform1f(this.u.u_px, px);
    gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
    gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
    gl.uniform3fv(this.u.u_ink, ink);
    [[this.map, "u_swellMap"], [noise, "u_noise"], [this.wood, "u_wood"]].forEach(([tex, name], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(this.u[name], i); });
    solids.bindCasts(gl, this.u, near);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.drawElementsInstanced(gl.TRIANGLES, n * n * 6, gl.UNSIGNED_SHORT, 0, blocks.length);
    gl.bindVertexArray(null);
  }

  remove(gl) {
    gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog); gl.deleteBuffer(this.at); gl.deleteTexture(this.map ?? null); gl.deleteTexture(this.wood ?? null);
    for (const m of Object.values(this.meshes)) gl.deleteBuffer(m);
    this.blocks = this.map = this.wood = null;
  }
}
