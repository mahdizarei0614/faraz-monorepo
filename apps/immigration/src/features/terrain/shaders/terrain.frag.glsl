#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
out vec4 fragColor;

float ridges(vec2 point, float time) {
  float fold = sin(point.x * 2.25 + point.y * 1.35 + 0.8 * sin(point.y * 2.4 - time));
  return fold + 0.46 * sin(point.x * 4.8 - point.y * 2.5)
    + 0.18 * sin(point.x * 8.0 + point.y * 5.4 + time);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float t = 0.25 * uTime;
  float horizon = 0.74;
  float slope = max(horizon - uv.y, 0.032);
  vec2 terrain = vec2((p.x - 0.23) * 2.2 / (slope + 0.42), 0.8 / (slope + 0.12));
  terrain.x += 1.2 + uPointer.x * 0.20;
  terrain.y += t * 0.32 + uPointer.y * 0.15;

  float height = ridges(terrain, t);
  float grade = ridges(terrain + vec2(0.025, 0.042), t) - height;
  float light = clamp(0.48 + grade * 4.3, 0.0, 1.0);
  float contour = abs(fract((height + terrain.y * 0.05) * 6.0) - 0.5);
  float contourWidth = max(fwidth(height * 6.0), 0.02);
  float line = 1.0 - smoothstep(0.015, 0.028 + contourWidth, contour);
  line *= 1.0 - smoothstep(0.10, 0.42, contourWidth);

  vec3 shadow = vec3(0.023, 0.075, 0.067);
  vec3 jade = vec3(0.110, 0.405, 0.280);
  vec3 ink = vec3(0.032, 0.059, 0.054);
  vec3 color = mix(shadow, jade, pow(light, 2.4));
  color += vec3(0.20, 0.49, 0.33) * line * (0.15 + light * 0.65);
  color = mix(color, ink, smoothstep(0.32, horizon, uv.y));
  color = mix(color, ink * 0.73, 1.0 - smoothstep(-0.13, 0.62, uv.x));
  color *= 1.0 - 0.34 * smoothstep(0.50, 1.0, length(p * vec2(0.70, 0.85)));
  fragColor = vec4(color, 1.0);
}
