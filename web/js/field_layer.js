/**
 * Landschaft aus vielen gleichen Körpern (field_layer.js): Bäume, Höfe, Hecken, Äcker, Felsen. Jedes Modell aus field_models.js
 * liegt einmal auf der Grafikkarte, dazu die Liste seiner Standorte aus field_sites.js. Gezeichnet wird ins selbe Zwischenbild
 * wie Berge und Städte (relief_layer.js), mit derselben Tiefe: Ein Berg verdeckt den Baum, der Baum den Hof hinter ihm.
 * Von Weitem stehen wenige große Bäume, näher dran kommen die übrigen dazu und alle schrumpfen auf ihr Maß.
 */

import { FIELD, KINDS, PER } from "./field_sites.js";
import { MODELS } from "./field_models.js";
import { STRIDE } from "./solid_kit.js";
import { CAST_GLSL, DEPTH_GLSL, LEAN } from "./solid_layer.js";
import { NOISE_TEX } from "./paper_grain.js";
import { DIR_GLSL, turn } from "./view_dir.js";

const FAR_ZOOM = 4.95, BEGIN = 6.12, FULL = 6.5; // Zoom bei 1x; dazwischen wachsen die Körper aus dem Boden, bei 6.56 gehen die Bilder der Übersicht
const NEAR = 9, WIDE = 3, SWELL = 2.3; // bei 3x stehen Bäume und Häuser 2.3-mal so groß da, ab 9x im Maß der Städte
const PATCH = 40; // Kantenlänge eines Stücks, das im Ganzen gezeichnet wird oder nicht
const FINE = 13;  // ab so vielen Bildpunkten je Daten-Pixel lohnt das feine Modell
/** Farbpaare hell und dunkel: Mauer, Fels, zwei Dächer, zwei Laubfarben, drei Äcker, Holz, Heu. */
const TONES = ["WHITE", "STONE", "ROCK_M", "ROCK_D", "THATCH", "THATCH_D", "ROOF_RD", "BARK_D", "LEAF_M", "LEAF_D", "PINE_M", "PINE_D", "THATCH", "SAND_D", "GRASS_L", "GRASS", "EARTH", "BARK_L", "BARK_L", "BARK_D", "THATCH", "THATCH_D"];

const PLACE = `
layout(location = 0) in vec3 a_pos;
layout(location = 4) in vec4 a_at;   // Ort, Höhe des Bodens, Größe
layout(location = 5) in vec4 a_more; // Drehung, Farbe, ab welcher Vergrößerung, Zufall
layout(location = 6) in float a_long; // Tiefe zu Breite
uniform float u_k;    // Vergrößerung der Karte
uniform float u_swell;
uniform float u_rise;
float sizeOf() { return a_at.w * u_swell * u_rise * (a_more.z > 0.0 ? smoothstep(a_more.z, a_more.z * 1.25, u_k) : 1.0); }
vec2 spin(vec2 p) { float c = cos(a_more.x), s = sin(a_more.x); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }`;
const VS = (peak) => `#version 300 es
precision highp float;
${PLACE}
layout(location = 1) in vec3 a_n;
layout(location = 2) in vec4 a_face;
layout(location = 3) in vec2 a_kind;
uniform vec4 u_box;
${DIR_GLSL}
${DEPTH_GLSL}
out vec3 v_pos;
out vec3 v_n;
out vec4 v_face;
flat out vec2 v_kind;
flat out vec4 v_more;
flat out vec3 v_foot;
void main() {
  float g = sizeOf();
  vec3 p = a_pos * g;
  vec3 at = vec3(a_at.xy + spin(vec2(p.x, p.y * a_long)), a_at.z + p.z);
  vec2 s = sheet(at.xy), c = (s - vec2(0.0, at.z) - u_box.xy) / (u_box.zw - u_box.xy);
  float d = depthOf(s.y, u_box, ${peak}.0);
  if (a_kind.x > 8.5 && a_kind.x < 9.5) d += 0.0004; // ein Acker liegt unter allem, was auf ihm steht
  gl_Position = g < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, d, 1.0);
  v_pos = at; v_n = vec3(spin(a_n.xy), a_n.z); v_face = vec4(a_face.xy, a_face.zw * g * vec2(1.0, a_long)); v_kind = a_kind; v_more = a_more; v_foot = vec3(a_at.xyz);
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec3 v_pos;
in vec3 v_n;
in vec4 v_face;
flat in vec2 v_kind;
flat in vec4 v_more;
flat in vec3 v_foot;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform float u_px;
uniform float u_night;
uniform float u_paper;
uniform vec3 u_tone[${TONES.length}];
uniform vec3 u_ink;
uniform vec3 u_glow;
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
void main() {
  float at = clamp((sheet(v_pos.xy).y - u_box.y) / (u_box.w - u_box.y + ${peak}.0), 0.0, 1.0) * 65535.0, kind = v_kind.x, hue = v_more.y;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(v_pos.z / 32.0, 0.0, 1.0), 0.8);
  vec3 look = normalize(vec3(-u_dir.y, u_dir.x, 1.0)), n = normalize(v_n);
  bool leaf = abs(kind - 7.0) < 0.5, rock = abs(kind - 1.0) < 0.5, soil = abs(kind - 9.0) < 0.5, hay = abs(kind - 10.0) < 0.5, round_ = leaf || rock || hay;
  float face = dot(n, look);
  if (!round_ && face < 0.0) n = -n;
  vec2 q = v_pos.xy - v_foot.xy; float up = v_pos.z - v_foot.z, seed = v_more.w * 40.0;
  if (soil) { // Acker: Furchen in Richtung der langen Seite, der Rand läuft ungleich aus, der Boden scheint durch
    vec2 m = v_face.xy * v_face.zw, rim2 = min(m, v_face.zw - m); float rag = noise(m * 2.3 + seed), rim = min(rim2.x, rim2.y);
    if (rim < 0.16 * rag) discard;
    float pitch = max(0.16, 2.6 / u_px), row = abs(fract(m.y / pitch + (noise(m * 0.8 + seed) - 0.5) * 0.35) - 0.5) * 2.0, wash = noise(m * 1.1 + seed * 2.0);
    int pair = hue < 0.40 ? 12 : hue < 0.72 ? 14 : 16;
    vec3 col = mix(u_tone[pair], u_tone[pair + 1], smoothstep(0.35, 0.9, row) * 0.6 + (wash - 0.5) * 0.45 + 0.24);
    col = mix(col, u_ink, smoothstep(0.84, 1.0, row) * 0.34 * smoothstep(5.0, 14.0, u_px) * smoothstep(0.25, 0.6, rag));
    col = mix(col, u_ink, castAt(vec3(v_pos.xy, v_pos.z)) * 0.42);
    o_geo.a = 0.0; // Wege laufen darüber
    o_col = vec4(col, 1.0) * mix(0.9, 0.5, smoothstep(0.35, 0.0, rim) * rag) * smoothstep(0.0, 0.25, rim + 0.1);
    return;
  }
  if (leaf && face < 0.30 * noise(vec2(q.x + q.y, up) * 6.0 + seed) - 0.02) discard; // Laub franst am Rand aus
  if (kind > 7.5 && kind < 8.5) { o_col = vec4(mix(mix(u_ink, u_tone[1], 0.2), u_glow, u_night * 0.85), 1.0); return; }
  vec2 lie = leaf || rock || hay ? vec2(dot(q, vec2(u_dir.x, u_dir.y)), up) : vec2(dot(q, normalize(vec2(-n.y, n.x) + 1e-5)), up);
  float spot = noise(lie * 2.6 + seed) - 0.5, speck = noise(lie * 6.0 + seed * 1.7) - 0.5;
  vec3 light_, dark_;
  if (leaf) { light_ = mix(u_tone[8], u_tone[10], hue) * 0.96; dark_ = mix(u_tone[9], u_tone[11], hue) * 0.84; }
  else if (rock) { light_ = u_tone[2]; dark_ = u_tone[3]; }
  else if (hay) { light_ = u_tone[20]; dark_ = u_tone[21]; }
  else if (abs(kind - 5.0) < 0.5) { float tile = step(0.62, hue); light_ = mix(u_tone[4], u_tone[6], tile * 0.75); dark_ = mix(u_tone[5], u_tone[7], tile * 0.75);
    light_ = mix(light_, dot(light_, vec3(0.3, 0.55, 0.15)) * vec3(1.04, 0.97, 0.84), 0.5) * 0.92; dark_ = mix(dark_, dot(dark_, vec3(0.3, 0.55, 0.15)) * vec3(1.05, 0.96, 0.82), 0.5); } // verwittert
  else if (abs(kind - 3.0) < 0.5) { light_ = u_tone[18]; dark_ = u_tone[19]; }
  else { light_ = mix(u_tone[0], u_tone[1], 0.15 + 0.3 * hue); dark_ = u_tone[1]; }
  float sun = dot(n, normalize(vec3(-0.80, 0.20, 0.56))) + spot * (leaf ? 0.55 : 0.2) + speck * (leaf ? 0.95 : 0.12) * smoothstep(5.0, 16.0, u_px);
  sun = min(sun, mix(1.0, 0.1, castAt(v_pos + n * 0.2)));
  if (leaf) { // auf dem Papier ist Laub graugrün wie bei den gezeichneten Bäumen, sonst ginge es im Sepia des Bodens unter
    light_ = mix(light_, dot(light_, vec3(0.34, 0.5, 0.16)) * vec3(0.99, 0.99, 0.66), u_paper * 0.66) * mix(1.0, 0.92, u_paper);
    dark_ = mix(dark_, dot(dark_, vec3(0.34, 0.5, 0.16)) * vec3(0.95, 0.96, 0.66), u_paper * 0.66) * mix(1.0, 0.84, u_paper);
  }
  // Drei Töne wie mit dem Pinsel gelegt, wie bei den Städten
  vec3 col = mix(dark_, light_, 0.30 + 0.70 * smoothstep(0.14, 0.34, sun));
  col = mix(col, light_ * 1.08 + vec3(1.0, 0.92, 0.72) * 0.09 * mix(1.0, 0.3, u_night), smoothstep(0.52, 0.74, sun) * 0.75);
  col = mix(col, dark_ * 0.66, smoothstep(0.02, -0.25, sun) * 0.8);
  col *= 1.0 + 0.16 * spot;
  if (leaf) col = mix(col, dark_ * 0.6, smoothstep(0.30, 0.0, up / max(0.05, v_face.w)) * 0.35);
  if (abs(kind - 5.0) < 0.5) col *= 1.0 - 0.22 * smoothstep(0.55, 0.9, abs(fract(v_face.y * v_face.w / 0.09) - 0.5) * 2.0) * smoothstep(9.0, 20.0, u_px); // Lagen auf dem Dach
  if (leaf) { // Blattbögen mit der Feder, auf der Schattenseite dichter
    float pitch = max(0.13, 3.6 / u_px), lane = (lie.y + 0.06 * sin(lie.x * 24.0 + seed)) / pitch, pen = smoothstep(0.30, 0.10, abs(fract(lane) - 0.5)) * smoothstep(0.42, 0.60, noise(lie * vec2(9.0, 5.0) + seed));
    col = mix(col, u_ink, pen * smoothstep(0.45, -0.05, sun) * 0.42 * smoothstep(9.0, 18.0, u_px));
  }
  // Tusche: Umriss runder Formen, Kanten gebauter
  float w = clamp(1.0 / u_px, 0.012, 0.16), edge = 0.0;
  if (round_) edge = smoothstep(0.42, 0.12, face) * (0.5 + 0.5 * noise(lie * 3.0 + 9.0)) * 0.75;
  if (mod(v_kind.y, 2.0) > 0.5) edge = smoothstep(w, w * 0.3, min(v_face.x, 1.0 - v_face.x) * v_face.z);
  if (v_kind.y > 1.5) edge = max(edge, smoothstep(w, w * 0.3, min(v_face.y, 1.0 - v_face.y) * v_face.w));
  col = mix(col, u_ink, edge * smoothstep(4.0, 11.0, u_px) * 0.72);
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
/** Schatten: derselbe Körper, auf den Boden gelegt. Der Schablonenpuffer sorgt dafür, dass sich Schatten nicht aufschaukeln. */
const SHADE_VS = (peak) => `#version 300 es
precision highp float;
${PLACE}
uniform vec4 u_box;
${DIR_GLSL}
${DEPTH_GLSL}
void main() {
  float g = sizeOf();
  vec3 p = a_pos * g;
  vec2 at = a_at.xy + spin(vec2(p.x, p.y * a_long)) + max(0.0, p.z) * vec2(${LEAN});
  vec2 s = sheet(at), c = (s - vec2(0.0, a_at.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = g < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y, u_box, ${peak}.0) - 0.0003, 1.0);
}`;
const SHADE_FS = `#version 300 es
precision highp float;
uniform vec4 u_shade;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
void main() { o_col = u_shade; o_geo = vec4(0.0); }`;

let sites = null; // Standorte je Modell, kommen aus dem Hintergrundprozess
export const setField = (lists) => { sites = lists; };

export class FieldPainter {
  constructor(gl, program, peak) {
    const uniforms = (prog, names) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)]));
    this.prog = program(VS(peak), FS(peak));
    this.u = uniforms(this.prog, ["u_box", "u_dir", "u_k", "u_swell", "u_rise", "u_px", "u_night", "u_paper", "u_tone", "u_ink", "u_glow", "u_noise", "u_casts", "u_castN", "u_castMap"]);
    this.shadeProg = program(SHADE_VS(peak), SHADE_FS);
    this.su = uniforms(this.shadeProg, ["u_box", "u_dir", "u_k", "u_swell", "u_rise", "u_shade"]);
    this.kinds = null;
  }

  /** Modelle und Standorte hochladen. Die Standorte liegen nach Stücken sortiert, damit nur das Sichtbare gezeichnet wird. */
  load(gl) {
    this.from = sites;
    this.kinds = KINDS.map((name, i) => {
      const { make, still, flat } = MODELS[name], list = sites[i], n = list.length / PER, cells = new Map();
      for (let k = 0; k < n; k++) { const id = `${Math.floor(list[k * PER] / PATCH)},${Math.floor(list[k * PER + 1] / PATCH)}`; (cells.get(id) ?? cells.set(id, []).get(id)).push(k); }
      const data = new Float32Array(list.length), parts = [];
      let w = 0;
      for (const [id, ks] of cells) { const [a, b] = id.split(",").map((v) => (Number(v) + 0.5) * PATCH); parts.push({ x: a, y: b, first: w, n: ks.length }); for (const k of ks) data.set(list.subarray(k * PER, k * PER + PER), PER * w++); }
      const at = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, at);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const mesh = (plain) => {
        const verts = new Float32Array(make(plain).data), vao = gl.createVertexArray(), buf = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
        [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 2, 10]].forEach(([l, m, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, m, gl.FLOAT, false, STRIDE * 4, o * 4); });
        for (const l of [4, 5, 6]) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); }
        gl.bindVertexArray(null);
        return { vao, buf, count: verts.length / STRIDE };
      };
      return { name, still, flat, n, at, parts, full: mesh(false), plain: mesh(true) };
    });
  }

  /** Was heute im Bild ist, oder null. */
  seen(box, dir, zoom) {
    if (!sites || zoom < BEGIN) return null;
    const [u, v] = turn(dir, ...FIELD.at), r = Math.max(...FIELD.r);
    return u + r < box[0] || u - r > box[2] || v + r < box[1] || v - r > box[3] + 6 ? null : { box, dir, zoom };
  }

  run(gl, u, { box, dir, zoom }, px, shadow) {
    const k = 2 ** (zoom - FAR_ZOOM), t = Math.max(0, Math.min(1, Math.log(k / WIDE) / Math.log(NEAR / WIDE))), swell = SWELL ** (1 - t), s = Math.max(0, Math.min(1, (zoom - BEGIN) / (FULL - BEGIN)));
    gl.uniform4f(u.u_box, ...box);
    gl.uniform2f(u.u_dir, ...dir);
    gl.uniform1f(u.u_k, k);
    gl.uniform1f(u.u_rise, s * s * (3 - 2 * s));
    const wide = (PATCH / 2) * (Math.abs(dir[0]) + Math.abs(dir[1])) + 3, inBox = (p) => { const [a, b] = turn(dir, p.x, p.y); return a > box[0] - wide && a < box[2] + wide && b > box[1] - wide && b < box[3] + wide + 6; };
    for (const o of this.kinds) {
      if (!o.n || o.flat !== undefined && shadow) continue;
      const parts = o.parts.filter(inBox);
      if (!parts.length) continue;
      const mesh = !shadow && px >= FINE ? o.full : o.plain;
      gl.uniform1f(u.u_swell, o.still ? 1 : swell);
      gl.bindVertexArray(mesh.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.at);
      if (o.flat) { gl.enable(gl.BLEND); gl.depthMask(false); }
      for (const p of parts) {
        const at = p.first * PER * 4;
        gl.vertexAttribPointer(4, 4, gl.FLOAT, false, PER * 4, at);
        gl.vertexAttribPointer(5, 4, gl.FLOAT, false, PER * 4, at + 16);
        gl.vertexAttribPointer(6, 1, gl.FLOAT, false, PER * 4, at + 32);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.count, p.n);
      }
      if (o.flat) { gl.disable(gl.BLEND); gl.depthMask(true); }
    }
    gl.bindVertexArray(null);
  }

  /** Nach dem Gelände, vor den Städten. solids: Zeichner der Städte, ihr Schatten fällt auch auf Bäume. */
  draw(gl, view, { px, style, rgb, noise, solids, all }) {
    if (this.from !== sites) { this.drop(gl); this.load(gl); }
    gl.enable(gl.DEPTH_TEST);
    const paint = (flat) => {
      gl.useProgram(this.prog);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, noise);
      gl.uniform1i(this.u.u_noise, 1);
      solids.bindCasts(gl, this.u, all);
      gl.uniform1f(this.u.u_px, px);
      gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
      gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
      gl.uniform3fv(this.u.u_tone, TONES.flatMap(rgb));
      gl.uniform3fv(this.u.u_ink, rgb("INK"));
      gl.uniform3fv(this.u.u_glow, rgb("LAVA_H"));
      const kinds = this.kinds;
      this.kinds = kinds.filter((o) => Boolean(o.flat) === flat);
      this.run(gl, this.u, view, px, false);
      this.kinds = kinds;
    };
    gl.disable(gl.BLEND);
    paint(true); // Äcker liegen unter den Schatten
    gl.enable(gl.BLEND);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.EQUAL, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.stencilMask(0xff);
    gl.depthMask(false);
    gl.useProgram(this.shadeProg);
    const a = style === "nacht" ? 0.45 : 0.36;
    gl.uniform4f(this.su.u_shade, ...rgb("INK").map((v) => v * a), a);
    this.run(gl, this.su, view, px, true);
    gl.disable(gl.STENCIL_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    paint(false);
    gl.enable(gl.BLEND);
  }

  drop(gl) {
    for (const o of this.kinds ?? []) { gl.deleteBuffer(o.at); for (const m of [o.full, o.plain]) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.buf); } }
    this.kinds = this.from = null;
  }
  remove(gl) { this.drop(gl); gl.deleteProgram(this.prog); gl.deleteProgram(this.shadeProg); }
}
