#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uRouteDepth;
uniform float uLocaleTurn;
uniform vec3 uAtmosphere;
uniform float uWaveEnergy;
uniform vec3 uWaveTone;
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
  float facing = cos(uLocaleTurn);
  float mirrored = 0.5 - 0.5 * facing;
  float horizon = mix(0.74, 0.68, uRouteDepth);
  p /= 1.0 + 0.11 * uRouteDepth;
  float slope = max(horizon - uv.y, 0.032);
  vec2 terrain = vec2((p.x - 0.23 * facing) * 2.2 / (slope + 0.42), 0.8 / (slope + 0.12));
  terrain.x += 1.2 + uPointer.x * 0.20;
  terrain.y += t * 0.32 + uPointer.y * 0.15;

  float height = ridges(terrain, t);
  float grade = ridges(terrain + vec2(0.025, 0.042), t) - height;
  float light = clamp(0.48 + grade * 4.3, 0.0, 1.0);
  float contour = abs(fract((height + terrain.y * 0.05) * 6.0) - 0.5);
  float contourWidth = max(fwidth(height * 6.0), 0.02);
  float line = 1.0 - smoothstep(0.015, 0.028 + contourWidth, contour);
  line *= 1.0 - smoothstep(0.10, 0.42, contourWidth);

  vec3 navy = vec3(0.025, 0.049, 0.104);
  float atmosphere = 1.0 - smoothstep(0.1, 1.06, length((uv - vec2(mix(0.64, 0.36, mirrored), 0.61)) * vec2(1.06, 1.17)));
  vec3 color = navy + uAtmosphere * atmosphere;
  float sideLight = mix(smoothstep(-0.22, 0.86, uv.x),
    smoothstep(-0.22, 0.86, 1.0 - uv.x), mirrored);
  float terrainVisibility = (1.0 - smoothstep(0.28, horizon, uv.y)) * sideLight;
  vec3 waveTone = pow(uWaveTone, vec3(1.27));
  float waveLight = 0.086 * pow(light, 2.6) + 0.48 * line * (0.13 + light * 0.58);
  color += waveTone * waveLight * terrainVisibility * uWaveEnergy;
  color *= 1.0 - 0.29 * smoothstep(0.49, 1.02, length(p * vec2(0.70, 0.85)));
  fragColor = vec4(color, 1.0);
}
