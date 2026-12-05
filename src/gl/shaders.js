export const vertexShader = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * Two looks blended by uMode:
 *  0 = "flow": an iridescent, domain-warped wave across the top of the screen.
 *  1 = "rings": glowing concentric ripples coming from two corners.
 * Palette = 4 colors sampled cyclically along the waves.
 */
export const fragmentShader = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uMode;
uniform float uIntensity;
uniform vec2 uPointer;
uniform vec3 uBg;
uniform vec3 uPal0;
uniform vec3 uPal1;
uniform vec3 uPal2;
uniform vec3 uPal3;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 palette(float t) {
  t = fract(t) * 4.0;
  vec3 c = mix(uPal0, uPal1, smoothstep(0.0, 1.0, t));
  c = mix(c, uPal2, smoothstep(1.0, 2.0, t));
  c = mix(c, uPal3, smoothstep(2.0, 3.0, t));
  c = mix(c, uPal0, smoothstep(3.0, 4.0, t));
  return c;
}

vec3 flowLook(vec2 p, float t) {
  vec2 q = vec2(fbm(p * 1.1 + t * 0.06), fbm(p * 1.1 + vec2(5.2, 1.3) - t * 0.05));
  float f = p.y * 1.25 - p.x * 0.55 + 1.1 * fbm(p * 0.8 + 1.9 * q + t * 0.035);
  // band position: upper part of the screen, slowly breathing
  float center = 1.25 + 0.08 * sin(t * 0.3);
  float band = exp(-pow((f - center) / 0.55, 2.0));
  float stripes = 0.5 + 0.5 * sin(f * 14.0 + q.y * 6.0 - t * 0.4);
  stripes = pow(stripes, 1.6);
  vec3 col = palette(f * 1.1 + q.x * 0.8 + t * 0.015);
  col *= 0.75 + 0.9 * stripes;
  // hot highlights (creamy white sheen)
  col += vec3(1.0, 0.97, 0.92) * pow(stripes, 6.0) * 0.35 * band;
  // chromatic fringe on the lower edge
  float edge = exp(-pow((f - center + 0.55) / 0.18, 2.0));
  col += palette(f * 0.9 + 0.5) * edge * 0.35;
  // faint secondary glow at the bottom
  float low = exp(-pow((p.y + 1.15) / 0.5, 2.0)) * 0.35 * fbm(p * 1.5 - t * 0.05);
  return col * band + palette(0.62) * low;
}

vec3 ringLook(vec2 p, float t, float aspect) {
  vec3 col = vec3(0.0);
  vec2 c1 = vec2(-aspect * 0.95, 1.05);
  vec2 c2 = vec2(aspect * 0.95, -1.05);
  for (int k = 0; k < 2; k++) {
    vec2 c = k == 0 ? c1 : c2;
    float warp = 0.14 * fbm(p * 1.2 + t * 0.08 + float(k) * 3.1);
    float d = length((p - c) * vec2(1.0, 1.6)) + warp;
    float r = 0.5 + 0.5 * sin(d * 10.0 - t * 1.1);
    float line = pow(r, 5.0);
    float glow = pow(r, 1.5) * 0.35;
    float fade = exp(-d * 2.1);
    col += palette(d * 0.45 - t * 0.04 + float(k) * 0.25) * (line + glow) * fade * 3.2;
    col += palette(0.1 + float(k) * 0.4) * fade * 0.22;
  }
  return col;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * 2.0;
  p.x *= aspect;
  p += uPointer * 0.08;
  float t = uTime;

  vec3 col = vec3(0.0);
  if (uMode < 0.999) col += flowLook(p, t) * (1.0 - uMode);
  if (uMode > 0.001) col += ringLook(p, t, aspect) * uMode;

  // vignette + base
  float vig = smoothstep(1.9, 0.3, length(p * vec2(0.8 / max(aspect, 0.6), 0.75)));
  vec3 base = uBg * (0.85 + 0.25 * vig);
  vec3 outCol = base + col * uIntensity * 1.15;
  // soft tone map to keep highlights creamy (vintage)
  outCol = 1.0 - exp(-outCol * 1.5);
  float lum = dot(outCol, vec3(0.299, 0.587, 0.114));
  outCol = clamp(mix(vec3(lum), outCol, 1.3), 0.0, 1.0);
  gl_FragColor = vec4(outCol, 1.0);
}
`;
