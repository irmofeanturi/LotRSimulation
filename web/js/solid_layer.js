/**
 * Echte Körper im Gelände (solid_layer.js). Sie kommen in dasselbe Zwischenbild wie die Berge (relief_layer.js) und teilen
 * sich mit ihnen die Tiefe: Vorn ist, was weiter unten auf der Karte steht. So verdeckt ein Berg den Turm und der Turm den
 * Berg, Bildpunkt für Bildpunkt. Der Schatten wird einmal aus Sicht der Sonne gerechnet und fällt auf Boden, Fels und den
 * Körper selbst. Neue Bauten kommen in SOLIDS, ihr Modell baut solid_kit.js.
 */

import { appState } from "./bus.js";
import { BARAD_DUR_FOOT_DY, BARAD_DUR_POS, BARAD_DUR_SCALE, TONE } from "./hires_art.js";
import { BARAD_DUR_FALL_DAY } from "./map_styles.js";
import { NOISE_TEX } from "./paper_grain.js";
import { DIR_GLSL, turn } from "./view_dir.js";
import { STRIDE } from "./solid_kit.js";
import { buildTower } from "./solid_tower.js";

const SOLIDS = [
  { name: "Barad-dûr", at: [BARAD_DUR_POS[0], BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY], scale: BARAD_DUR_SCALE, make: buildTower, reach: 14, high: 31, until: BARAD_DUR_FALL_DAY,
    tones: ["TOWER_M", "TOWER_D", "MORD_M", "MORD_D"] },
];
const LEAN = [0.5, 0.2]; // so weit rückt der Schatten je Daten-Pixel Höhe nach Osten und Süden, wie in hires_layer.js
const CAST_SIZE = 1024, TALL = 40;

/** GLSL: Liegt der Punkt (x, y, Höhe) im Schatten eines Körpers? 0 bis 1. */
export const CAST_GLSL = `
uniform sampler2D u_castMap;
uniform vec3 u_cast; // linke obere Ecke, Kantenlänge. 0: kein Körper zu sehen
float castAt(vec3 p) {
  if (u_cast.z <= 0.0) return 0.0;
  vec2 q = (p.xy + p.z * vec2(${LEAN}) - u_cast.xy) / u_cast.z;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return 0.0;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) sum += smoothstep(0.25, 0.75, texture(u_castMap, q + (vec2(i & 1, i >> 1) - 0.5) * 0.004).r * ${TALL}.0 - p.z);
  return sum * 0.25;
}`;
/** GLSL: Tiefe eines Punkts nach seiner Lage am Boden, für Gelände und Körper gleich. */
export const DEPTH_GLSL = `
float depthOf(float ground, vec4 box, float peak) { return 1.0 - 2.0 * clamp((ground - box.y + 4.0) / (box.w - box.y + peak + 8.0), 0.0, 1.0); }`;

const VS = (peak) => `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_n;
layout(location = 2) in vec4 a_face;
layout(location = 3) in vec2 a_kind;
uniform vec4 u_box;
${DIR_GLSL}
${DEPTH_GLSL}
out vec3 v_pos;
out vec4 v_face;
flat out vec3 v_n;
flat out vec2 v_kind;
void main() {
  vec3 p = a_pos;
  float near = 0.0;
  if (a_kind.x > 3.5) { p += vec3(u_dir * a_face.x * a_face.z, a_face.y * a_face.w); near = 6.0; } // das Auge steht immer quer zum Blick
  vec2 s = sheet(p.xy), c = (s - vec2(0.0, p.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y + near, u_box, ${peak}.0), 1.0);
  v_pos = p; v_face = a_face; v_n = a_n; v_kind = a_kind;
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec3 v_pos;
in vec4 v_face;
flat in vec3 v_n;
flat in vec2 v_kind;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform float u_px;
uniform float u_night;
uniform float u_paper;
uniform float u_time;
uniform vec3 u_tone[4]; // Stein, Stein im Schatten, Fels, Fels im Schatten
uniform vec3 u_fire[2];
uniform vec3 u_ink;
uniform vec4 u_eye; // Ort des Auges, Reichweite seines Scheins
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
/** Das lidlose Auge: Flammenkranz, dunkler Rand, Iris, Schlitz. p von -1 bis 1. */
void eye(vec2 p) {
  p *= vec2(9.0, 7.0) / vec2(6.4, 2.9);
  float lid = pow(max(0.0, 1.0 - p.x * p.x), 0.85), a = atan(p.y, p.x), r = length(p);
  float tongue = noise(vec2(p.x * 2.6 + 9.0, p.y * 0.9 - u_time * 0.5 + 40.0)) * 0.6 + noise(vec2(p.x * 6.5 + 30.0, p.y * 1.3 - u_time * 0.8)) * 0.4; // züngelt nach oben
  float rim = abs(p.y) - lid, flame = smoothstep(0.12 + 1.5 * tongue * tongue * (p.y > 0.0 ? 1.3 : 0.45), 0.0, max(rim, abs(p.x) - 1.0 + 0.0));
  if (flame < 0.3) discard;
  vec3 col = mix(u_fire[0] * 0.55, mix(u_fire[0], u_fire[1], 0.35), smoothstep(0.3, 1.0, flame));
  if (abs(p.x) < 0.96 && abs(p.y) < lid * 0.9) {
    float iris = length(p * vec2(6.4, 2.9)) / 3.6, vein = noise(vec2(a * 7.0, 3.0));
    col = mix(u_fire[0] * 0.32, mix(u_fire[1], u_fire[0], smoothstep(0.35, 1.0, iris + (vein - 0.5) * 0.3)), smoothstep(1.12, 0.92, iris));
    col = mix(u_ink * 0.4, col, smoothstep(0.05, 0.10, abs(p.x) + 0.06 * abs(p.y / 0.8) * abs(p.y / 0.8)));
  }
  o_col = vec4(col, 1.0);
}
void main() {
  float ground = sheet(v_pos.xy).y;
  float at = clamp((ground - u_box.y) / (u_box.w - u_box.y + ${peak}.0), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(v_pos.z / 32.0, 0.0, 1.0), 0.8); // 0.8: Körper, 1: Gelände
  if (v_kind.x > 3.5) { o_geo.b = 0.0; eye(v_face.xy); return; } // ohne Höhe zieht das Blatt keine Tusche um die Flammen
  if (v_kind.x > 1.5 && v_kind.x < 2.5) { // Glut hinter Schlitzen und Toren
    o_col = vec4(mix(u_fire[1], u_fire[0], smoothstep(0.1, 0.9, abs(v_face.x - 0.5) * 1.6 + v_face.y * 0.3)) * mix(0.92, 1.05, u_night), 1.0);
    return;
  }
  vec3 n = dot(v_n, vec3(-u_dir.y, u_dir.x, 1.0)) < 0.0 ? -v_n : v_n; // immer die Seite, die uns ansieht
  bool stone = v_kind.x < 0.5;
  if (!stone && v_kind.x < 1.5 && v_pos.z < 0.75 * noise(v_pos.xy * 1.3) + 0.35 * noise(v_pos.xy * 4.0)) discard; // der Fels läuft ungleich in den Boden aus
  vec3 iron = mix(vec3(0.60, 0.57, 0.60), vec3(0.66, 0.60, 0.57), u_paper); // schwarzer Stein, dunkler als der Fels ringsum
  vec3 light_ = stone ? u_tone[0] * iron : u_tone[2], dark_ = stone ? u_tone[1] * iron : u_tone[3];
  vec2 lie = vec2(dot(v_pos.xy, normalize(vec2(-n.y, n.x) + 1e-5)), v_pos.z); // Lage auf der Wand: entlang, hoch
  float spot = noise(lie * vec2(0.55, 0.30) + n.xy * 9.0) - 0.5, speck = noise(lie * 3.1 + 17.0) - 0.5;
  float sun = dot(n, normalize(vec3(-0.80, 0.20, 0.56))) + spot * 0.16, hidden = castAt(v_pos + n * 0.35);
  sun = min(sun, mix(1.0, 0.12, hidden));
  // Drei Töne wie mit dem Pinsel gelegt
  vec3 col = mix(dark_, light_, 0.42 + 0.58 * smoothstep(0.20, 0.34, sun));
  col = mix(col, light_ * 1.12 + vec3(1.0, 0.92, 0.78) * 0.12 * mix(1.0, 0.3, u_night), smoothstep(0.56, 0.70, sun) * 0.8);
  col = mix(col, dark_ * 0.70, smoothstep(0.04, -0.14, sun) * 0.75);
  col *= 1.0 + 0.22 * spot + 0.12 * speck;
  // Quaderlagen, erst aus der Nähe
  if (stone && abs(n.z) < 0.7) {
    float row = v_pos.z / 0.42, id = floor(row), joint = smoothstep(0.10, 0.0, abs(fract(row) - 0.5) - 0.40) ;
    float up = lie.x / 0.8 + 0.5 * mod(id, 2.0) + noise(vec2(id * 3.1, 5.0)) * 0.4;
    float gap = max(1.0 - smoothstep(0.03, 0.09, 0.5 - abs(fract(row) - 0.5)), 1.0 - smoothstep(0.02, 0.05, 0.5 - abs(fract(up) - 0.5)));
    float block = noise(vec2(floor(up) * 5.7, id * 3.3)) - 0.5;
    col *= 1.0 + (block * 0.22 - gap * 0.20) * smoothstep(9.0, 18.0, u_px) * smoothstep(0.25, 0.6, noise(lie * 0.5 + 60.0) + 0.1);
  }
  // Federstriche im Schatten, sie laufen die Wand hinab
  float pitch = max(0.34, 3.4 / u_px), lane = lie.x / pitch + (noise(lie * vec2(0.5, 0.2)) - 0.5) * 0.7, thin = clamp(1.25 / u_px, 0.03, 0.3) / pitch;
  float pen = smoothstep(thin, thin * 0.3, abs(fract(lane) - 0.5)) * smoothstep(0.38, 0.55, noise(vec2(floor(lane) * 7.3, lie.y * 0.35)) + 0.10);
  col = mix(col, u_ink, pen * smoothstep(0.26, 0.10, sun) * smoothstep(1.6, 3.4, u_px) * (stone ? 0.42 : 0.55));
  // Asche liegt auf Absätzen und am Fuß
  col = mix(col, u_tone[2], clamp(smoothstep(0.75, 0.95, n.z) * 0.55 + smoothstep(3.0, 0.2, v_pos.z) * 0.45, 0.0, 0.8) * (0.7 + 0.6 * spot));
  // Schein des Auges auf Hörnern und Zinnen
  vec3 to = u_eye.xyz - v_pos;
  float glow = u_eye.w > 0.0 ? smoothstep(u_eye.w, 0.0, length(to)) * (0.35 + 0.65 * max(0.0, dot(n, normalize(to)))) : 0.0;
  col += u_fire[0] * glow * mix(0.55, 0.75, u_night);
  // Tusche auf den Kanten
  float w = clamp(1.15 / u_px, 0.035, 0.22), edge = 0.0, kind = v_kind.y;
  if (mod(kind, 2.0) > 0.5) edge = smoothstep(w, w * 0.35, min(v_face.x, 1.0 - v_face.x) * v_face.z);
  if (kind > 1.5) edge = max(edge, smoothstep(w, w * 0.35, min(v_face.y, 1.0 - v_face.y) * v_face.w));
  col = mix(col, u_ink, edge * smoothstep(1.2, 3.2, u_px) * (0.45 + 0.5 * noise(lie * 1.3 + 7.0)));
  if (v_kind.x > 2.5) col = u_ink * 0.7;
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
/** Schatten aus Sicht der Sonne: Jeder Punkt rückt entlang des Lichts auf die Ebene, die Höhe bleibt stehen. */
const CAST_VS = `#version 300 es
layout(location = 0) in vec3 a_pos;
layout(location = 3) in vec2 a_kind;
uniform vec3 u_cast;
out float v_z;
void main() {
  vec2 q = (a_pos.xy + a_pos.z * vec2(${LEAN}) - u_cast.xy) / u_cast.z;
  gl_Position = a_kind.x > 3.5 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(q * 2.0 - 1.0, 0.0, 1.0);
  v_z = a_pos.z;
}`;
const CAST_FS = `#version 300 es
precision highp float;
in float v_z;
out vec4 o;
void main() { o = vec4(max(0.0, v_z) / ${TALL}.0); }`;
/** Der Boden der Ebene hat kein Gelände: Hier liegt der Schatten auf einer eigenen Fläche. */
const FLOOR_VS = (peak) => `#version 300 es
precision highp float;
uniform vec4 u_box;
uniform vec3 u_cast;
${DIR_GLSL}
${DEPTH_GLSL}
out vec2 v_pos;
void main() {
  v_pos = u_cast.xy + vec2(gl_VertexID & 1, gl_VertexID >> 1) * u_cast.z;
  vec2 s = sheet(v_pos), c = (s - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y, u_box, ${peak}.0), 1.0);
}`;
const FLOOR_FS = `#version 300 es
precision highp float;
in vec2 v_pos;
uniform vec3 u_ink;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
${CAST_GLSL}
void main() { float a = castAt(vec3(v_pos, 0.0)) * 0.42; o_col = vec4(u_ink * a, a); o_geo = vec4(0.0); }`;

export class SolidPainter {
  constructor(gl, program, peak) {
    const uniforms = (prog, names) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)]));
    this.prog = program(VS(peak), FS(peak));
    this.u = uniforms(this.prog, ["u_box", "u_dir", "u_px", "u_night", "u_paper", "u_time", "u_tone", "u_fire", "u_ink", "u_eye", "u_noise", "u_cast", "u_castMap"]);
    this.castProg = program(CAST_VS, CAST_FS);
    this.cu = uniforms(this.castProg, ["u_cast"]);
    this.floorProg = program(FLOOR_VS(peak), FLOOR_FS);
    this.fu = uniforms(this.floorProg, ["u_box", "u_dir", "u_ink", "u_cast", "u_castMap"]);
    this.none = gl.createVertexArray();
    this.items = SOLIDS.map((spec) => {
      const verts = spec.make().build(spec.scale, [...spec.at, 0]), vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 2, 10]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, o * 4); });
      gl.bindVertexArray(null);
      const r = spec.reach, size = 2 * r + spec.high * LEAN[0] + 2, cast = [spec.at[0] - r - 1, spec.at[1] - r - 1 - (size - 2 * r - 2 - spec.high * LEAN[1]) / 2, size];
      return { ...spec, vao, buf, count: verts.length / STRIDE, cast, eye: eyeOf(verts) };
    });
  }

  /** Körper, der heute steht und im Bild ist. */
  seen(box, dir) {
    const day = Number(appState.day ?? 0);
    return this.items.filter((o) => { const [a, b] = turn(dir, ...o.at), far = o.reach + o.high; return day < o.until && a > box[0] - far && a < box[2] + far && b > box[1] - far && b < box[3] + far; });
  }

  shadow(gl, o) {
    if (o.map) return o.map;
    o.map = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, o.map);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, CAST_SIZE, CAST_SIZE);
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.map, 0);
    gl.viewport(0, 0, CAST_SIZE, CAST_SIZE);
    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
    gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX); // es zählt der höchste Punkt auf dem Weg des Lichts
    gl.useProgram(this.castProg);
    gl.uniform3f(this.cu.u_cast, ...o.cast);
    gl.bindVertexArray(o.vao);
    gl.drawArrays(gl.TRIANGLES, 0, o.count);
    gl.bindVertexArray(null);
    gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    return o.map;
  }

  /** Nach dem Gelände ins selbe Zwischenbild. look: box, dir, px, style, rgb(Name) aus der Farbtafel der Gegend. */
  draw(gl, o, { box, dir, px, style, rgb, noise }) {
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.shadow(gl, o));
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(this.floorProg);
    gl.bindVertexArray(this.none);
    gl.uniform4f(this.fu.u_box, ...box);
    gl.uniform2f(this.fu.u_dir, ...dir);
    gl.uniform3f(this.fu.u_cast, ...o.cast);
    gl.uniform1i(this.fu.u_castMap, 4);
    gl.uniform3fv(this.fu.u_ink, rgb("INK"));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.useProgram(this.prog);
    gl.bindVertexArray(o.vao);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.uniform1i(this.u.u_noise, 1);
    gl.uniform1i(this.u.u_castMap, 4);
    gl.uniform3f(this.u.u_cast, ...o.cast);
    gl.uniform4f(this.u.u_box, ...box);
    gl.uniform2f(this.u.u_dir, ...dir);
    gl.uniform1f(this.u.u_px, px);
    gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
    gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
    gl.uniform1f(this.u.u_time, (performance.now() / 1000) % 1000);
    gl.uniform3fv(this.u.u_tone, o.tones.flatMap(rgb));
    gl.uniform3fv(this.u.u_fire, ["LAVA", "LAVA_H"].flatMap(rgb));
    gl.uniform3fv(this.u.u_ink, rgb("INK"));
    gl.uniform4f(this.u.u_eye, ...(o.eye ?? [0, 0, 0]), o.eye ? 9 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, o.count);
    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
  }

  remove(gl) {
    for (const o of this.items) { gl.deleteVertexArray(o.vao); gl.deleteBuffer(o.buf); if (o.map) gl.deleteTexture(o.map); }
    for (const p of [this.prog, this.castProg, this.floorProg]) gl.deleteProgram(p);
    gl.deleteVertexArray(this.none);
  }
}

/** Ort des Auges: die Ecke mit dem Stoff EYE. */
function eyeOf(verts) {
  for (let o = verts.length - STRIDE; o >= 0; o -= STRIDE) if (verts[o + 10] === 4) return [verts[o], verts[o + 1], verts[o + 2]];
  return null;
}
export const toneOf = (pal, rgbOf) => (name) => rgbOf(pal[TONE[name]]).map((v) => v / 255);
