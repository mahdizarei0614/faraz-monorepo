#version 300 es
precision highp float;

in vec2 vOffset;
flat in vec4 vParticle;
flat in float vGlow;
flat in vec3 vTone;
flat in float vLiquidPalette;
out vec4 fragColor;

void main() {
  float radius = vParticle.x;
  float blur = vParticle.y;
  float distancePx = length(vOffset);
  float disc = radius + blur * 0.82;
  float focused = 1.0 - smoothstep(0.8, 4.0, blur);
  float core = 1.0 - smoothstep(radius - 0.60, radius + 0.65, distancePx);
  float bokeh = 1.0 - smoothstep(disc * 0.52, disc + 0.75, distancePx);
  float rim = 1.0 - smoothstep(disc * 0.12, disc * 0.36 + 0.7, abs(distancePx - disc * 0.72));
  float exposure = pow((radius + 0.8) / (radius + 0.8 + blur * 0.52), 1.67);
  float haloExtent = radius * 1.4 + blur * 0.52 + 0.9 + vGlow * 6.0;
  float halo = exp(-2.8 * distancePx * distancePx / (haloExtent * haloExtent));
  float energy = mix(bokeh + rim * 0.12, core, focused) + halo * (0.23 + vGlow * 0.62);
  energy *= exposure * vParticle.z * (1.0 + vGlow * 1.35);

  vec3 baseTone = vTone * mix(vec3(1.0, 0.79, 0.58), vec3(0.87, 0.92, 1.0), vLiquidPalette);
  vec3 highlight = mix(vTone, mix(vec3(1.0, 0.96, 0.83), vec3(0.93, 1.0, 1.0), vLiquidPalette), 0.29);
  vec3 color = mix(baseTone, highlight, mix(vParticle.w * 0.72, 1.0, vGlow * 0.76));
  fragColor = vec4(color * energy, 0.0);
}
