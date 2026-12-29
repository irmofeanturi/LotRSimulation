/** Wie räumliches Wasser aussieht (water_look.js): ein Stück GLSL für die Wasserflächen (water_layer.js) und für Wasser an Körpern (solid_layer.js). */
export const WATER_GLSL = `
uniform vec3 u_wet[4]; // Farbe des Stils: Wasser, flaches Wasser, Glanz, Ufer
vec3 foamTone() { return mix(vec3(1.0), u_wet[2], 0.55) * mix(0.66, 0.99, smoothstep(0.35, 0.75, dot(u_wet[2], vec3(0.33)))); } // Gischt: nachts gedämpft, auf Papier warm
/** p Ort auf der Karte, shore Abstand vom Ufer, foam 0 bis 1 aufgewühlt. Die Wellen liegen immer quer zum Blick. */
vec3 waterLook(vec2 p, float shore, float foam, float px, float t) {
  vec2 s = sheet(p);
  float broad = noise(p * 0.21 + 5.0) - 0.5, fine = noise(p * 0.8 + 31.0) - 0.5;
  vec3 col = u_wet[0] * (0.92 + 0.12 * smoothstep(3.5, 0.6, shore) + 0.16 * broad + 0.05 * fine);
  col = mix(col, u_wet[1], 0.42 * smoothstep(1.1 + fine, 0.1, shore));
  float near = smoothstep(2.0, 5.0, px), gap = 0.62, lane = s.y / gap + (noise(s * vec2(0.22, 0.5)) - 0.5) * 2.2, id = floor(lane);
  float dash = noise(vec2(s.x * 0.55 + id * 17.3 + t * 0.12, id * 3.7)), thin = clamp(1.6 / (px * gap), 0.05, 0.22), at = abs(fract(lane) - 0.5);
  col = mix(col, u_wet[2], near * 0.55 * smoothstep(thin, thin * 0.3, at) * smoothstep(0.66, 0.78, dash));
  col = mix(col, u_wet[0] * 0.66, near * 0.40 * smoothstep(thin, thin * 0.3, abs(at - 0.24)) * smoothstep(0.62, 0.76, noise(vec2(s.x * 0.5 + id * 9.1 + 70.0, id * 5.3))));
  vec2 q = p + (vec2(noise(p * 2.3 + 11.0), noise(p * 2.3 + 47.0)) - 0.5) * 0.9;
  float churn = noise(q * vec2(1.5, 1.1) + vec2(0.0, -t * 0.6)) * 0.55 + noise(mat2(0.8, 0.6, -0.6, 0.8) * q * 3.1 + vec2(4.0, -t)) * 0.28 + noise(mat2(0.6, 0.8, -0.8, 0.6) * q * 7.3 + vec2(9.0, -t)) * 0.17;
  return mix(col, foamTone(), smoothstep(0.62, 0.30, churn - foam * 0.55 + 0.12) * smoothstep(0.02, 0.35, foam) * 0.9);
}`;
