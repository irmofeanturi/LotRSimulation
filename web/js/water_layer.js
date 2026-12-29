/**
 * Räumliches Wasser (water_layer.js): Der Spiegel liegt tiefer als das Land, ringsum stehen die Ufer. Es kommt in dasselbe
 * Zwischenbild wie Berge und Körper (relief_layer.js) und teilt mit ihnen die Tiefe. Was davon zu sehen ist, sagt eine
 * Schablone aus dem Umriss des Wassers: Durch sie blickt man in das Bett wie durch ein Fenster. So stimmt aus jeder Richtung,
 * welches Ufer man sieht und welches das Land verdeckt. Spiegelungen legt relief_layer.js darüber, sobald das Bild steht.
 */

import { lngLatToData } from "./proj.js";
import { NOISE_TEX } from "./paper_grain.js";
import { DIR_GLSL, turn } from "./view_dir.js";
import { CAST_GLSL, DEPTH_GLSL } from "./solid_layer.js";
import { WATER_GLSL } from "./water_look.js";
import { waterTones } from "./map_styles.js";
import { WATERS } from "./water_sites.js";

export const OPEN = 1, PIT = 2; // Stellen der Schablone: Wasserfläche, Grube
const FINE = 3, FAR = 6, SMALL = 0.8; // Bildpunkte der Uferkarte je Daten-Pixel, weiteste Entfernung darin, darunter bleibt das Wasser flach

const VS = (peak) => `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_pos; // Ort, dahinter: 1 Wand, 0 Spiegel
uniform vec4 u_box;
${DIR_GLSL}
${DEPTH_GLSL}
out vec4 v_pos;
void main() {
  vec2 s = sheet(a_pos.xy), c = (s - vec2(0.0, a_pos.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y, u_box, ${peak}.0), 1.0);
  v_pos = a_pos;
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec4 v_pos;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform vec4 u_area;
uniform sampler2D u_shore;
uniform float u_px;
uniform float u_time;
uniform float u_deep;
uniform vec3 u_ink;
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
${WATER_GLSL}
void main() {
  vec2 p = v_pos.xy, rim = min(p - u_area.xy, u_area.zw - p);
  if (min(rim.x, rim.y) < 5.0 * noise(p * 1.9)) discard; // am Rand des Ausschnitts geht es ungleich in das flache Wasser über
  float at = clamp((sheet(p).y - u_box.y) / (u_box.w - u_box.y + ${peak}.0), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, 0.0, 0.65); // 0.65: Wasser
  if (v_pos.w > 0.5) { // Uferwand: oben Erde und Kies, unten nass
    float down = -v_pos.z / u_deep, grit = noise(p * 2.7) - 0.5;
    o_col = vec4(mix(u_wet[3], mix(u_wet[3], u_ink, 0.55), smoothstep(0.1, 0.9, down + grit * 0.7)) * (1.0 + 0.3 * grit), 1.0);
    return;
  }
  float shore = texture(u_shore, (p - u_area.xy) / (u_area.zw - u_area.xy)).r * ${FAR}.0;
  vec3 col = waterLook(p, shore, 0.0, u_px, u_time);
  col = mix(col, u_ink, 0.34 * castAt(vec3(p, -u_deep)));
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
const MASK_FS = `#version 300 es
precision highp float;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
void main() { o_col = o_geo = vec4(0.0); }`;

/** Vieleck auf ein Rechteck beschneiden. */
function clip(ring, [x0, y0, x1, y1]) {
  for (const [k, edge, sign] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
    const out = [];
    ring.forEach((p, i) => {
      const q = ring[(i + ring.length - 1) % ring.length], a = (q[k] - edge) * sign >= 0, b = (p[k] - edge) * sign >= 0;
      if (a !== b) { const t = (edge - q[k]) / (p[k] - q[k]), m = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; m[k] = edge; out.push(m); }
      if (b) out.push(p);
    });
    ring = out;
    if (!ring.length) break;
  }
  return ring;
}

/** Ecken rund schneiden, sonst sieht man dem Ufer aus der Nähe seine Strecken an. Am Rand des Ausschnitts bleibt es stehen. */
const rounder = (ring) => ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return [at(0.25), at(0.75)]; });

/** Rot: Abstand jedes Punkts im Wasser zum Ufer, 0 bis 255 für 0 bis FAR. Grün: hier oder dicht daneben ist Wasser oder eine Grube. */
function shoreMap(rings, pits, [x0, y0, x1, y1]) {
  const w = Math.round((x1 - x0) * FINE), h = Math.round((y1 - y0) * FINE), c = new OffscreenCanvas(w, h), ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.beginPath();
  for (const r of rings) { r.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"]((x - x0) * FINE, (y - y0) * FINE)); ctx.closePath(); }
  ctx.fill("evenodd");
  const px = ctx.getImageData(0, 0, w, h).data;
  ctx.lineWidth = 5; ctx.stroke();
  for (const r of pits) { ctx.beginPath(); r.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"]((x - x0) * FINE, (y - y0) * FINE)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const wide = ctx.getImageData(0, 0, w, h).data, d = new Float32Array(w * h), far = FAR * FINE, D = Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 127 ? far : 0;
  const look = (o, q, step) => { if (d[q] + step < d[o]) d[o] = d[q] + step; };
  for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const o = y * w + x; if (d[o]) { look(o, o - 1, 1); look(o, o - w, 1); look(o, o - w - 1, D); look(o, o - w + 1, D); } }
  for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) { const o = y * w + x; if (d[o]) { look(o, o + 1, 1); look(o, o + w, 1); look(o, o + w + 1, D); look(o, o + w - 1, D); } }
  const data = new Uint8Array(w * h * 2);
  for (let i = 0; i < d.length; i++) { data[i * 2] = Math.min(255, (d[i] / far) * 255); data[i * 2 + 1] = wide[i * 4 + 3]; }
  return { w, h, data };
}

let outlines = null; // Umrisse aller Gewässer, einmal geholt
const loadOutlines = () => (outlines ??= fetch("/data/water.geojson").then((r) => r.json()).then(({ features }) => features.filter((f) => f.geometry.type === "Polygon").flatMap((f) => f.geometry.coordinates.map((r) => r.map((c) => lngLatToData(...c)).slice(0, -1)))));

export class WaterPainter {
  constructor(gl, program, peak, wake) {
    const uniforms = (prog, names) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)]));
    this.prog = program(VS(peak), FS(peak));
    this.u = uniforms(this.prog, ["u_box", "u_dir", "u_area", "u_shore", "u_px", "u_time", "u_deep", "u_ink", "u_wet", "u_noise", "u_casts", "u_castN", "u_castMap"]);
    this.maskProg = program(VS(peak), MASK_FS);
    this.mu = uniforms(this.maskProg, ["u_box", "u_dir"]);
    this.wake = wake;
    this.items = WATERS.map((w) => ({ ...w }));
  }

  /** Umrisse zuschneiden, Ufer und Spiegel als Dreiecke ablegen. */
  async build(o) {
    o.busy = true;
    try {
      const all = await loadOutlines(), [x0, y0, x1, y1] = o.box, edge = ([x, y]) => x === x0 || x === x1 || y === y0 || y === y1;
      const rings = all.filter((r) => r.some(([x, y]) => x > x0 && x < x1 && y > y0 && y < y1)).map((r) => clip(rounder(rounder(r)), o.box)).filter((r) => r.length > 2);
      const data = [], put = (x, y, z, wall) => data.push(x, y, z, wall), fans = [];
      for (const [list, bit] of [[rings, OPEN], [o.pits ?? [], PIT]]) for (const r of list) { fans.push([data.length / 4, r.length, bit]); for (const [x, y] of r) put(x, y, 0, 0); }
      const from = data.length / 4;
      for (const r of rings) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; if (edge(p) && edge(q)) return; for (const [c, z] of [[p, 0], [q, 0], [q, -1], [p, 0], [q, -1], [p, -1]]) put(...c, z * o.deep, 1); });
      const walls = [from, data.length / 4 - from], z = -o.deep;
      const plane = data.length / 4, STEP = 3; // kleine Felder: depthOf() kappt am Bildrand, ein großes Rechteck stünde dadurch schief im Raum
      for (let y = y0; y < y1; y += STEP) for (let x = x0; x < x1; x += STEP) { const u = Math.min(x1, x + STEP), v = Math.min(y1, y + STEP); for (const c of [[x, y], [u, y], [u, v], [x, y], [u, v], [x, v]]) put(...c, z, 0); }
      o.fresh = { data: new Float32Array(data), fans, walls, plane: [plane, data.length / 4 - plane], shore: shoreMap(rings, o.pits ?? [], o.box) };
    } catch (e) { console.warn(`[water_layer] ${o.name} bleibt flach:`, e.message); o.broken = true; }
    this.wake?.();
  }

  load(gl, o) {
    const { data, shore, ...rest } = o.fresh, vao = gl.createVertexArray(), buf = gl.createBuffer(), tex = gl.createTexture();
    o.fresh = null;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, shore.w, shore.h, 0, gl.RG, gl.UNSIGNED_BYTE, shore.data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
    o.shape = { vao, buf, tex, ...rest };
  }

  /** Gewässer im Bild, die schon ein Bett haben. px: Bildpunkte je Daten-Pixel. */
  seen(gl, box, dir, px) {
    if (px < SMALL) return [];
    return this.items.filter((o) => {
      const [x0, y0, x1, y1] = o.box, [a, b] = turn(dir, (x0 + x1) / 2, (y0 + y1) / 2), r = Math.hypot(x1 - x0, y1 - y0) / 2;
      if (a + r < box[0] || a - r > box[2] || b + r < box[1] || b - r > box[3] || o.broken) return false;
      if (o.fresh) this.load(gl, o);
      if (!o.shape && !o.busy) this.build(o);
      return Boolean(o.shape);
    });
  }

  /** Die Schablone, noch vor dem Gelände. Sie bleibt stehen: Auch Körper mit `pit` brauchen sie. */
  mask(gl, list, box, dir) {
    gl.enable(gl.STENCIL_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.useProgram(this.maskProg); gl.uniform4f(this.mu.u_box, ...box); gl.uniform2f(this.mu.u_dir, ...dir);
    gl.stencilFunc(gl.ALWAYS, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT);
    for (const { shape } of list) { gl.bindVertexArray(shape.vao); for (const [first, n, bit] of shape.fans) { gl.stencilMask(bit); gl.drawArrays(gl.TRIANGLE_FAN, first, n); } } // jede zweite Überdeckung hebt sich auf, so entstehen auch Inseln
    gl.stencilMask(0xff); gl.colorMask(true, true, true, true);
    gl.bindVertexArray(null);
    gl.disable(gl.STENCIL_TEST);
  }

  /** Ufer und Spiegel. */
  draw(gl, list, { box, dir, px, style, ink, noise, solids, near }) {
    const place = (u) => { gl.uniform4f(u.u_box, ...box); gl.uniform2f(u.u_dir, ...dir); };
    gl.enable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.stencilFunc(gl.EQUAL, OPEN, OPEN | PIT); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    gl.useProgram(this.prog); place(this.u);
    gl.uniform1f(this.u.u_px, px); gl.uniform1f(this.u.u_time, (performance.now() / 1000) % 1000);
    gl.uniform3fv(this.u.u_ink, ink); gl.uniform3fv(this.u.u_wet, waterTones(style));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, noise); gl.uniform1i(this.u.u_noise, 1);
    solids.bindCasts(gl, this.u, near);
    for (const { shape, box: area, deep } of list) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shape.tex); gl.uniform1i(this.u.u_shore, 0);
      gl.uniform4f(this.u.u_area, ...area); gl.uniform1f(this.u.u_deep, deep);
      gl.bindVertexArray(shape.vao);
      gl.drawArrays(gl.TRIANGLES, ...shape.plane);
      gl.drawArrays(gl.TRIANGLES, ...shape.walls);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND);
  }

  remove(gl) {
    this.wake = null;
    for (const { shape } of this.items) if (shape) { gl.deleteVertexArray(shape.vao); gl.deleteBuffer(shape.buf); gl.deleteTexture(shape.tex); }
    gl.deleteProgram(this.prog); gl.deleteProgram(this.maskProg);
  }
}
