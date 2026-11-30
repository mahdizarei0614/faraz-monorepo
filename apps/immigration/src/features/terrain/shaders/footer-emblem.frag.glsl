#version 300 es
precision highp float;

uniform sampler2D uEmblem;
uniform float uTime;
uniform vec2 uSize;
out vec4 fragColor;

vec2 grainSeed(vec2 cell) {
  vec3 p = fract(cell.xyx * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.xx + p.yz) * p.zy);
}

void main() {
  vec2 p = gl_FragCoord.xy / uSize - 0.5;
  // Shallow relief keeps the seal readable even at the widest point of its turn.
  float yaw = 0.12 * sin(uTime * 0.39);
  vec2 uv = p / (1.0 + p.x * sin(yaw) * 0.38);
  uv.x /= cos(yaw);
  uv += 0.5;
  vec4 mark = texture(uEmblem, uv);
  vec2 bevel = vec2(0.004 + 0.004 * sin(yaw), -0.006);
  float back = texture(uEmblem, uv + bevel).a;
  float rim = max(0.0, mark.a - back);

  // Individual grains stay anchored to the artwork while their light changes.
  vec2 grain = uv * 38.0;
  vec2 seed = grainSeed(floor(grain));
  vec2 position = 0.5 + (seed - 0.5) * 0.32;
  float distanceToGrain = length(fract(grain) - position);
  float radius = 0.20 + 0.085 * seed.x;
  float aa = max(0.025, 0.55 * fwidth(distanceToGrain));
  float particle = 1.0 - smoothstep(radius-aa, radius+aa, distanceToGrain);
  float pulse = 0.66 + 0.34 * sin(6.283 * seed.y + uTime * (0.65 + seed.x));
  float sweep = 1.0 - smoothstep(0.015, 0.23,
    abs(uv.x + 0.28 * uv.y - (0.63 + 0.54 * sin(uTime * 0.31))));

  float alpha = mark.a * (0.58 + 0.40 * particle * pulse) + rim * 0.26;
  vec3 material = mark.rgb * (0.91 + 0.12 * sweep);
  vec3 glint = mix(material, vec3(1.0, 0.93, 0.80), 0.45);
  vec3 color = mix(material, glint, min(1.0, particle * pulse * 0.73 + rim));
  float shadow = back * (1.0 - mark.a) * 0.38;
  alpha = min(alpha, 1.0);
  fragColor = vec4(color * alpha + vec3(0.13, 0.23, 0.42) * shadow, alpha + shadow);
}
