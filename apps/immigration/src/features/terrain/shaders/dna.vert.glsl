#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform float uRouteDepth;
uniform float uLocaleTurn;
// Facing, incoming growth, outgoing breakup/fade, share of the common field.
uniform vec4 uLocaleLayer;
uniform vec2 uCamera;
uniform vec3 uHover;
uniform ivec4 uDensity;
const int sceneCount = 10;
uniform float uComposition[sceneCount];
uniform vec4 uFaqSpheres[4];
uniform vec4 uLabAreas[2];
uniform highp sampler2D uContactAtlas;
uniform vec3 uContactArea;
uniform vec3 uParticleTone;
uniform vec3 uGreenLiquid;
uniform vec3 uPurpleLiquid;

out vec2 vOffset;
flat out vec4 vParticle;
flat out float vGlow;
flat out vec3 vTone;
flat out float vLiquidPalette;

const float tau = 6.28318530718;
const float nearDepth = 3.12;
const float farDepth = 9.03;

vec3 turnY(vec3 point, float angle) {
  vec2 turned = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * point.xz;
  return vec3(turned.x, point.y, turned.y);
}

uint hash(uint value) {
  value = (value ^ (value >> 16u)) * 0x7feb352du;
  value = (value ^ (value >> 15u)) * 0x846ca68bu;
  return value ^ (value >> 16u);
}

float random(uint seed) {
  return float(hash(seed) & 65535u) / 65535.0;
}

vec2 waypoint(uint seed, int step) {
  uint value = hash(seed ^ (uint(step) * 0x9e3779b9u));
  return vec2(float(value & 65535u), float(value >> 16u)) / 32767.5 - 1.0;
}

vec2 wander(uint seed, float rate) {
  float clock = uTime * rate + random(seed ^ 0x2c97u) * 32.0;
  int step = int(floor(clock));
  float f = fract(clock);
  float f2 = f * f;
  float f3 = f2 * f;
  float inverse = 1.0 - f;
  // Cubic B-spline over seeded waypoints, like TorobTicket's living dots.
  vec4 weights = vec4(inverse * inverse * inverse,
    3.0 * f3 - 6.0 * f2 + 4.0, -3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0, f3) / 6.0;
  return waypoint(seed, step - 1) * weights.x + waypoint(seed, step) * weights.y
    + waypoint(seed, step + 1) * weights.z + waypoint(seed, step + 2) * weights.w;
}

float worldProgress(float screenPosition, float extension) {
  float fraction = (screenPosition + extension) / (1.0 + extension * 2.0);
  return nearDepth * fraction / mix(farDepth, nearDepth, fraction);
}

vec4 helix(uint seed, float variation, vec2 drift) {

  int rails = uDensity.z;
  bool strand = gl_InstanceID < rails * 2;
  int rungIndex = max(0, gl_InstanceID - rails * 2);
  float row = float(rungIndex / uDensity.w);
  float count = float(uDensity.x);
  float extra = float(uDensity.y);
  float extension = extra / count;
  float railProgress = (float(gl_InstanceID % rails) + mix(0.04, 0.96, variation)) / float(rails);
  float screenPosition = strand
    ? mix(-extension, 1.0 + extension, railProgress)
    : (row + 0.5 - extra) / count;
  float across = strand ? (gl_InstanceID < rails ? -1.0 : 1.0)
    : 1.92 * ((float(rungIndex % uDensity.w) + mix(0.15, 0.85, variation)) / float(uDensity.w) - 0.5);

  // Eye-space endpoints are beyond the hero. Interpolating through the
  // inverse projection keeps 18 join centers evenly spaced in the viewport.
  float lens = uResolution.y * 0.92;
  float aspect = uResolution.x / uResolution.y;
  vec2 axisBottom = vec2(0.96, 0.0);
  vec2 axisTop = vec2(0.22, 1.0);
  vec2 nearScreen = mix(axisBottom, axisTop, -extension);
  vec2 farScreen = mix(axisBottom, axisTop, 1.0 + extension);
  vec3 nearPoint = vec3((nearScreen - 0.5) * uResolution * nearDepth / lens, nearDepth);
  vec3 farPoint = vec3((farScreen - 0.5) * uResolution * farDepth / lens, farDepth);
  vec3 axis = farPoint - nearPoint;
  vec3 direction = normalize(axis);
  vec3 side = normalize(vec3(axis.y, -axis.x, 0.0));
  vec3 perpendicular = cross(direction, side);

  float start = worldProgress(0.0, extension);
  float span = worldProgress(1.0, extension) - start;
  float progress = worldProgress(screenPosition, extension);
  // Continue the winding past the near end. Only the lower overhang is
  // extended, so the join spacing and the focus in the viewport stay intact.
  float lowerTail = clamp(-screenPosition / extension, 0.0, 1.0);
  progress -= (0.31 + 0.11 * smoothstep(1.0, 3.5, aspect)) * lowerTail * lowerTail;
  float winding = tau * 2.48 / span;
  float angle = 1.1 + (progress - start) * winding + uTime * 0.23;
  float radius = 0.64 * min(1.0, 0.55 + aspect * 0.4);
  vec3 radial = cos(angle) * side + sin(angle) * perpendicular;
  vec3 around = cos(angle) * perpendicular - sin(angle) * side;
  vec3 center = nearPoint + axis * progress + radial * (across * radius);

  if (strand) {
    vec3 tangent = normalize(axis + around * (across * radius * winding));
    vec3 tubeAcross = normalize(cross(tangent, radial));
    float spin = random(seed ^ 0x6ac5u) * tau;
    float spread = sqrt(random(seed ^ 0x26eau)) * 0.084;
    center += radial * (cos(spin) * spread + drift.x * 0.046)
      + tubeAcross * (sin(spin) * spread + drift.y * 0.046);
  } else {
    float bow = (1.0 - across * across) * 0.085;
    center += direction * (bow + drift.x * 0.030) + around * drift.y * 0.027;
  }

  float focalProgress = worldProgress(0.51, extension);
  vec3 focalPoint = nearPoint + axis * focalProgress;
  // Turn the complete helix around its focal depth. At PI, the near end is
  // on the opposite side; the camera and depth-of-field stay in model space.
  mat2 languageTurn=mat2(cos(uLocaleTurn),-sin(uLocaleTurn),sin(uLocaleTurn),cos(uLocaleTurn));
  vec2 turnedCenter=languageTurn*vec2(center.x,center.z-focalPoint.z);
  center.x=turnedCenter.x;
  center.z=focalPoint.z+turnedCenter.y;
  vec2 turnedFocus=languageTurn*vec2(focalPoint.x,0.0);
  focalPoint.x=turnedFocus.x;
  focalPoint.z+=turnedFocus.y;
  vec3 local = center - focalPoint;
  float yaw = -uCamera.x * 0.082;
  float pitch = uCamera.y * 0.068;
  float yawDepth = local.z * cos(yaw) - local.x * sin(yaw);
  float depth = focalPoint.z + local.y * sin(pitch) + yawDepth * cos(pitch);
  vec2 position = focalPoint.xy + vec2(local.x * cos(yaw) + local.z * sin(yaw),
    local.y * cos(pitch) - yawDepth * sin(pitch));
  // The extended near tail can pass behind the eye during the language turn.
  // Project against the near plane so it cannot reappear inverted on screen.
  depth = max(depth, 0.35);
  vec2 pixel = uResolution * 0.5 + position * lens / depth;

  // An inverse-distance circle of confusion puts both ends out of focus.
  float focusError = 1.0 / depth - 1.0 / focalPoint.z;
  float defocus = max(0.0, abs(focusError) - 0.008);
  float blur = uResolution.y * min(0.032, defocus * (focusError > 0.0 ? 0.63 : 0.60));
  float dotSize = mix(0.009, 0.021, pow(random(seed ^ 0x98a1u), 2.0));
  dotSize = strand ? dotSize : dotSize * 1.16;
  dotSize = max(0.62, dotSize * lens / depth);
  return vec4(pixel, dotSize, blur);
}

float bottleRadius(int bottle, float y) {
  if (bottle == 0) {
    float flank = mix(0.68, 0.16, clamp((y + 0.80) / 1.24, 0.0, 1.0));
    return flank * mix(0.79, 1.0, smoothstep(-0.90, -0.80, y));
  }
  if (bottle == 1) {
    float distance = y + 0.212;
    float bowl = sqrt(max(0.0, 0.688 * 0.688 - distance * distance));
    return y > -0.21 ? max(bowl, 0.16) : bowl;
  }
  float body = mix(0.27, 0.39, smoothstep(-0.90, -0.77, y));
  return mix(body, 0.19, smoothstep(0.51, 0.68, y));
}

vec3 tiltBottle(vec3 point, vec2 roll, vec2 pitch) {
  float rolledY = dot(point.xy, roll);
  return vec3(point.x * roll.y - point.y * roll.x,
    rolledY * pitch.y - point.z * pitch.x,
    rolledY * pitch.x + point.z * pitch.y);
}

vec4 labFlask(int chapter, uint seed, vec2 drift, out vec3 tone, out float light) {
  bool triangular = chapter == 3;
  int bottle = triangular ? 0 : 1 + gl_InstanceID % 2;
  float offset = float(bottle) * 2.13;
  float wave = uTime * 0.62 + offset;
  float lean = (bottle == 2 ? -0.33 : 0.30) + sin(wave) * 0.075;
  float tip = -0.19 + sin(wave * 0.71 + 1.4) * 0.065;
  vec2 roll = vec2(sin(lean), cos(lean));
  vec2 pitch = vec2(sin(tip), cos(tip));
  // Turn around the bottle's own upright axis before its existing tilt, so
  // the left-leaning triangular flask keeps its composition in both languages.
  // Express world-up in that rotating model space to keep the liquid level.
  vec3 up = turnY(vec3(roll.x * pitch.y, roll.y * pitch.y, -pitch.x), -uLocaleTurn);

  vec4 region = uLabAreas[triangular ? 1 : 0];
  vec2 size = region.zw * uResolution;
  float scale = max(1.0, min(size.x * (triangular ? 0.54 : 0.215), size.y * 0.45));
  vec2 center = (region.xy + region.zw * 0.5) * uResolution;
  center.x += (triangular ? 0.0 : (bottle == 1 ? -1.16 : 1.16)) * scale;
  center += vec2(cos(wave * 0.8) * 0.075, sin(wave) * 0.10) * scale;

  float t = random(seed ^ 0x4adu);
  float layer = random(seed ^ 0x715bu);
  float phase = random(seed ^ 0xc19u);
  float angle = random(seed ^ 0xf18bu) * tau;
  vec2 direction = vec2(cos(angle), sin(angle));
  vec3 glass = vec3(0.56, 0.80, 1.0);
  vec3 liquid = bottle == 0 ? uPurpleLiquid
    : bottle == 1 ? uGreenLiquid : vec3(1.0, 0.63, 0.28);
  float level = (bottle == 2 ? -0.06 : -0.28) + sin(wave * 1.13) * 0.028;
  float y;
  float blur;
  vec3 point;

  if (layer < 0.46 || layer > 0.87) {
    // Fresnel highlights make the sides legible through the transparent face.
    bool rim = layer > 0.87;
    y = mix(-0.90, 0.93, t);
    if (rim) y = phase < 0.72 ? mix(0.86, 0.98, t) : mix(-0.90, -0.77, t);
    float lip = smoothstep(0.85, 0.90, y) * (1.0 - smoothstep(0.96, 0.99, y));
    float radius = bottleRadius(bottle, y) + lip * 0.047;
    point = vec3(direction.x * radius, y, direction.y * radius);
    vec3 normal = tiltBottle(turnY(vec3(direction.x, 0.0, direction.y), uLocaleTurn), roll, pitch);
    float edge = pow(1.0 - abs(normal.z), 1.7);
    float glint = pow(max(0.0, dot(normal, vec3(-0.66, 0.08, 0.74))), 8.0);
    light = mix(0.21, 0.98, edge) + glint * 0.63 + float(rim) * 0.46;
    tone = mix(glass, vec3(0.89, 0.97, 1.0), edge * 0.57 + glint * 0.27);
    blur = mix(1.4, 0.30, edge) + max(0.0, -normal.z) * 1.4;
  } else {
    bool surface = layer > 0.74;
    float swirl = sin(angle * 2.0 + uTime * 0.92 + t * 4.1) * 0.26;
    vec2 flow = vec2(cos(angle + swirl), sin(angle + swirl));
    float fraction = surface && phase > 0.62 ? mix(0.87, 0.99, t) : sqrt(phase) * 0.96;
    y = surface ? level : mix(-0.88, level + 0.24, t);
    vec2 inside = flow * fraction * bottleRadius(bottle, y);
    if (surface) {
      // Solve the liquid plane in glass space so it stays level while the glass tilts.
      float slosh = sin(inside.x * 7.0 + wave * 2.4) * 0.027
        + sin(inside.y * 8.0 - wave) * 0.017;
      y = (level + slosh - dot(up.xz, inside)) / up.y;
      inside = flow * min(length(inside), bottleRadius(bottle, y) * 0.97);
      y = (level + slosh - dot(up.xz, inside)) / up.y + drift.y * 0.012;
    }
    point = vec3(inside.x, y, inside.y);
    float underWater = 1.0 - smoothstep(level - 0.025, level + 0.018, dot(up, point));
    float depth = smoothstep(-0.89, level + 0.10, y);
    tone = mix(liquid * 0.65, mix(liquid, vec3(1.0), 0.37), surface ? 0.88 : depth * 0.71);
    light = surface ? 1.12 : mix(0.57, 1.02, depth) * underWater;
    blur = surface ? 0.55 : mix(1.05, 2.7, t);
  }

  vec3 turned = tiltBottle(turnY(point, uLocaleTurn), roll, pitch);
  vec2 pixel = center + (turned.xy / (1.0 - turned.z * 0.10) + drift * 0.021) * scale;
  vec2 cursor = (uHover.xy * 0.5 + 0.5) * uResolution;
  float drag = random(seed ^ 0xb4d9u);
  float reach = min(uResolution.y * 0.14, scale * 0.94) * mix(0.76, 1.19, t);
  vec2 away = (pixel - cursor) / reach;
  vec2 gust = vec2(sin(away.y * 3.0 + wave), cos(away.x * 3.0 - wave * 0.64));
  vec2 field = (away + gust * 0.15 + drift * 0.23) * vec2(0.9, 1.16);
  float pressure = exp(-1.9 * dot(field, field));
  vec2 outward = away * inversesqrt(dot(away, away) + 0.18);
  float flutter = 0.56 + 0.31 * sin(uTime * mix(1.1, 2.9, t) + phase * tau);
  // Vary how far and in which direction each grain gets carried by the push.
  float response = mix(0.035, 0.96, drag * drag);
  vec2 tumble = direction * flutter + drift * 0.65;
  pixel += (outward * 0.78 + tumble) * (pressure * uHover.z * scale * 0.39 * response);
  light *= triangular ? 0.78 : 1.0;
  float dotSize = max(0.65, scale * mix(0.006, 0.016, phase * phase));
  return vec4(pixel, dotSize, blur * max(0.75, scale / 100.0));
}

// Grains are born along the spine and then along each leaflet. Each grain
// keeps its own place on a curled blade as it opens, including the tip.
vec3 serviceFrond(float t, float lane, float phase, vec2 drift, float aspect,
    out float light, out float grain, out float softness) {
  int leaflet = gl_InstanceID % 25;
  bool stem = leaflet == 0;
  float side = leaflet % 2 == 0 ? -1.0 : 1.0;
  float joint = stem ? t : (floor(float(leaflet - 1) * 0.5) + 1.0) / 14.0;
  float path = joint * 0.57 + (stem ? 0.0 : (0.05 + t * 0.24));
  float birth = path + (lane - 0.5) * 0.044;
  float opening = smoothstep(birth - 0.12, min(0.99, birth + 0.24), uLocaleLayer.y);
  float detach = smoothstep(0.06 + (0.85 - path) * 0.42 + lane * 0.04, 1.0, uLocaleLayer.z);
  float growing = 4.0 * opening * (1.0 - opening);
  float sway = sin(uTime * 0.29 + joint * 2.2);
  vec3 p = vec3(0.22 - joint * 0.08 - joint * joint * 0.36 + sway * joint * 0.026,
    -0.15 + joint * 1.19, 0.045 * sin(joint * 4.2));

  // The young crozier curls back toward the stem. As the rolled edge opens,
  // the mature outline reaches full length without gathering grains at one point.
  if (!stem) {
    float span = (0.17 + 0.26 * sin(joint * 3.35)) * (1.0 - 0.65 * joint);
    float rib = phase < 0.4 ? -1.0 : (phase < 0.8 ? 1.0 : (phase < 0.9 ? 0.0 : lane * 2.0 - 1.0));
    float arch = sin(t * tau * 0.5);
    vec2 blade = vec2(t, 0.78 * t * t + 0.16 * t + arch * rib * 0.14);
    float curl = (1.0 - opening) * (0.52 + 2.2 * t);
    blade = mat2(cos(curl), sin(curl), -sin(curl), cos(curl)) * blade;
    float budRadius = growing * (0.002 + 0.006 * t);
    vec2 bead = vec2(cos(phase * tau), sin(phase * tau)) * budRadius;
    p.xy += blade * vec2(side, 1.0) * span * mix(0.52, 1.0, opening) + bead;
    p.z += span * t * (side * 0.25 + sway * 0.13) + arch * 0.026;
  }
  // Release starts at the outer tips. The flecks lift in small shared eddies
  // with enough individual drift for the silhouette to fray along its edge.
  float breeze = 2.2 * joint + 1.6 * t + uTime * 0.32;
  p.xy += detach * vec2(side * 0.030 + sin(breeze) * 0.055,
    0.046 + 0.025 * cos(breeze)) + detach * detach * (drift * 0.084 + vec2(0.015, 0.055));
  p.z += detach * (lane - 0.5) * 0.16;
  p.xy += drift * vec2(0.007, 0.006);
  float fit = min(1.0, aspect * 1.35);
  p.x = mix(0.62, 0.77, smoothstep(0.65, 1.6, aspect)) + p.x * fit / aspect;
  float awake = smoothstep(0.0, 0.22, uLocaleLayer.y);
  light = awake * opening * (1.0 - detach) * (1.0 + 0.18 * growing);
  grain = (1.0 + growing * (stem ? 0.12 : 0.34)) * (1.0 - 0.24 * detach);
  softness = detach * (0.0011 + lane * 0.0015);
  return p;
}

// A moving crown stays pointed while the shaft accretes at its final scale.
// Only the crown rides the growth front. Grains lower down settle into place.
vec3 disciplineCrystals(float t, float lane, float phase, vec2 drift, float aspect,
    out float light, out float softness) {
  int crystal = gl_InstanceID % 3;
  float shard = float(crystal);
  float height = crystal == 0 ? 0.95 : (crystal == 1 ? 0.67 : 0.54);
  float tilt = crystal == 0 ? -0.10 : (crystal == 1 ? 0.36 : -0.51);
  float radius = height * 0.134;
  float yaw = uTime * 0.09 + shard * 0.72;
  float face = floor(lane * 6.0);
  float angle = tau * face / 6.0 + yaw;
  vec2 corner = vec2(cos(angle), sin(angle));
  vec2 next = vec2(cos(angle + tau / 6.0), sin(angle + tau / 6.0));
  bool shoulder = phase > 0.91;
  float level = shoulder ? 0.76 : t;
  float delay = 0.065 * shard;
  float heightBuilt = clamp((uLocaleLayer.y - delay) / (1.0 - delay), 0.0, 1.0);
  float widthBuilt = 1.0 - pow(1.0 - heightBuilt, 3.0);
  float cap = widthBuilt * 0.24;
  float shaft = heightBuilt - cap;
  float across = shoulder ? t : (phase < 0.60 ? 0.0 : fract(lane * 6.0));
  float taper = min(1.0 - level, 0.24) / 0.24;
  float surface = level;
  float seated = 1.0;
  if (level >= 0.76) {
    surface = shaft + cap * (1.0 - taper);
    // Fewer luminous grains fit on a small seed. Compensate for projected
    // area so the first facets glow gently without an additive flash.
    light = widthBuilt * heightBuilt;
  } else {
    seated = smoothstep(-0.09, 0.08, shaft - level + heightBuilt * 0.09);
    light = widthBuilt * seated;
  }
  vec2 facet = mix(corner, next, across) * radius * taper * widthBuilt * (0.82 + 0.24 * surface);
  float pitch = 0.37 + 0.07 * sin(shard + uTime * 0.13);
  vec2 sideView = mat2(cos(pitch), sin(pitch), -sin(pitch), cos(pitch)) * vec2(surface * height, facet.y);
  mat2 lean = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt));
  vec2 profile = lean * vec2(facet.x, sideView.x);
  profile += (1.0 - seated) * vec2(corner.x * 0.031, -0.023);
  softness = 0.0014 * (1.0 - seated);

  if (uLocaleLayer.z > 0.0) {
    // Oblique cleavage planes split adjacent faces into coherent pieces.
    // Upper pieces loosen first. Each opens a narrow seam before it drifts.
    float slab = floor(clamp(level * 3.0 + 0.20 * cos(tau * (face + across) / 6.0), 0.0, 2.99));
    float sector = floor(face * 0.5);
    uint piece = uint(crystal * 9) + uint(slab * 3.0 + sector);
    float weight = random(piece ^ 0x7b2du);
    float wait = (2.0 - slab) * 0.12 + weight * 0.105;
    float crack = smoothstep(wait, 0.93 + 0.06 * weight, uLocaleLayer.z);
    float cleave = crack * crack;
    float bearing = (sector * 2.0 + 1.0) * tau / 6.0 + yaw;
    float spin = (random(piece ^ 0xf53u) - 0.5) * 1.34 * cleave;
    vec2 pivot = lean * vec2(cos(bearing) * radius * 0.65 * widthBuilt,
      (slab + 0.5) / 3.0 * height * heightBuilt * cos(pitch));
    profile = pivot + mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * (profile - pivot);
    profile += vec2(cos(bearing) * (0.07 + 0.08 * weight), 0.050 + weight * 0.032) * crack;
    profile.y -= cleave * (0.09 + 0.14 * weight);
    profile += cleave * drift * (0.013 + 0.019 * phase);
    light *= 1.0 - smoothstep(0.05, 1.0, crack);
    softness += cleave * (0.0014 + weight * 0.0018);
  }
  profile.x += crystal == 0 ? 0.0 : (crystal == 1 ? -0.077 : 0.065);
  profile += drift * 0.005;
  float fit = min(1.0, aspect * 1.45);
  float center = mix(0.60, 0.73, smoothstep(0.65, 1.6, aspect));
  return vec3(center + profile.x * fit / aspect, 0.026 + profile.y, sideView.y + shard * 0.021);
}

// The figures and crescents stay in the logo's original frame. Only the
// geography turns about its polar axis. The anchor follows the heading's FLIP.
vec4 contactEmblem(vec4 samplePoint, float variation, vec2 drift, out vec3 tone, out float light) {
  vec2 p = samplePoint.xy;
  float kind = samplePoint.w;
  float depth = variation;
  float span = uContactArea.z * uResolution.y;
  float scale = span * 0.5;
  light = 1.0;
  if (kind < 1.5) {
    vec3 earth = turnY(samplePoint.xyz, -0.40 + uTime * 0.21 + sin(uLocaleTurn) * 0.35);
    earth.yz = mat2(0.966, 0.259, -0.259, 0.966) * earth.yz;
    p = 0.496 * mat2(0.985, -0.174, 0.174, 0.985) * earth.xy + vec2(0.160, -0.317);
    depth = smoothstep(0.0, 0.8, earth.z);
    light = smoothstep(0.0, 0.15, earth.z) * mix(0.18, 1.0, kind);
    tone = mix(vec3(0.31,0.62,0.86), vec3(0.80,0.94,1.0), depth * kind);
  } else {
    tone = kind < 2.5 ? mix(vec3(0.15,0.42,0.85), vec3(0.38,0.66,1.0), variation)
      : mix(vec3(0.89,0.50,0.10), vec3(1.0,0.76,0.30), variation);
  }
  float grain = min(uResolution.y * 0.0018, span * 0.0068);
  vec2 pos = uContactArea.xy * uResolution + scale * (p + drift * (kind < 1.5 ? 0.012 : 0.030));
  vec2 distanceToCursor = (pos - (uHover.xy * 0.5 + 0.5) * uResolution) / max(span * 0.19, 1.0);
  float proximity = exp(-dot(distanceToCursor, distanceToCursor) * 1.8) * uHover.z;
  pos += (distanceToCursor + drift * 0.6) * proximity * scale * mix(0.05, 0.085, variation);
  float size = max(0.52, grain * mix(0.51, 1.28, variation * variation));
  float blur = grain * (0.12 + (1.0 - depth) * 0.68);
  return vec4(pos, size, blur);
}

vec4 formation(int chapter, uint seed, vec2 drift, out float light) {
  float t = random(seed ^ 0x4adu);
  float lane = random(seed ^ 0x715bu);
  float phase = random(seed ^ 0xc19u);
  float width = uResolution.x;
  float height = uResolution.y;
  float aspect = width / height;
  float depth = (random(seed ^ 0x91a3u) - 0.5) * aspect * 0.90;
  vec2 point;
  float blur;

  float language = clamp(uLocaleTurn / (tau * 0.5), 0.0, 1.0);
  float grain = 1.0;
  light = 1.0;

  if (chapter == 2) {
    // Both ends are drawn beyond the viewport so the streams have no visible tips.
    float stream = floor(lane * 6.0) / 5.0;
    float x = mix(-0.18, 1.18, t);
    // Match each grain to the opposite slope at its current screen column.
    // The change travels along the streams with a small delay between ribbons.
    float delay = 0.32 * clamp(x * 0.7 + stream * 0.3, 0.0, 1.0);
    float bend = smoothstep(delay, delay + 0.68, language);
    float y = 0.06 + 0.83 * mix(x, 1.0 - x, bend) + (stream - 0.5) * 0.24
      + mix(sin(x * 7.5 + stream * 1.3 - uTime * 0.24),
        sin((1.0 - x) * 7.5 + stream * 1.3 - uTime * 0.24), bend) * 0.105;
    point = vec2(x, y) + drift * vec2(0.030 / aspect, 0.033);
    blur = abs(stream - 0.46) * 0.024 * height;
  } else if (chapter == 4) {
    int index = gl_InstanceID % 4;
    vec4 sphere = uFaqSpheres[index];
    float latitude = t * 2.0 - 1.0;
    float longitude = lane * tau + uTime * (index % 2 == 0 ? 0.16 : -0.13);
    float crossSection = sqrt(max(0.0, 1.0 - latitude * latitude));
    vec3 shell = turnY(vec3(crossSection * cos(longitude), latitude, crossSection * sin(longitude)), uLocaleTurn);
    vec2 closed = shell.xy * (0.90 + phase * 0.10) * (1.0 + shell.z * 0.10);
    // Pull the front and back of the sphere outward into a ring that frames the answer.
    float rimAngle = atan(shell.y + 0.0001, shell.x);
    vec2 open = vec2(cos(rimAngle), sin(rimAngle)) * (1.17 + phase * 0.17);
    vec2 local = mix(closed, open, sphere.w);
    local += drift * mix(0.033, 0.11, sphere.w);
    point = sphere.xy + local * vec2(sphere.z / aspect, sphere.z);
    blur = (0.0005 + max(0.0, -shell.z) * 0.0031) * height;
  } else if (chapter == 5) {
    float band = floor(lane * 5.0) / 4.0;
    float x = mix(-0.14, 1.14, t);
    // Bend each band through its new wave phase without exchanging grains
    // across the viewport. The crest briefly rises as the change passes.
    float delay = 0.28 * clamp((1.0 - x) * 0.6 + band * 0.4, 0.0, 1.0);
    float bend = smoothstep(delay, delay + 0.72, language);
    float clock = band * 2.5 - uTime * 0.14;
    float y = 0.24 + band * 0.55 + mix(sin(x * 4.5 + clock),
      sin((1.0 - x) * 4.5 + clock), bend) * 0.09
      + sin(bend * tau * 0.5) * sin(x * 5.2 + band * 2.7) * 0.055;
    point = vec2(x, y) + drift * vec2(0.027 / aspect, 0.026);
    blur = (0.004 + abs(band - 0.5) * 0.017) * height;
  } else if (chapter == 6) {
    // A stiller field at Contact, without bursts or full fade-outs.
    point = vec2(t, lane) + wander(seed, 0.070) * vec2(0.015 / aspect, 0.009);
    blur = (0.001 + phase * 0.006) * height;
  } else if (chapter == 7) {
    // Three inclined orbital paths for Covered Countries.
    float ring = floor(lane * 3.0);
    float radius = 0.36 + ring * 0.085;
    float angle = tau * t + uTime * (0.11 + ring * 0.024);
    float reshape = smoothstep(0.06 * ring, 0.88 + 0.06 * ring, language);
    float tilt = mix(-0.50 + ring * 0.46, 0.50 - ring * 0.46, reshape);
    float opening = 0.50 + 0.18 * sin(reshape * tau * 0.5);
    vec2 arc = vec2(cos(angle), opening * sin(angle)) * radius;
    arc = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * arc;
    point = vec2(0.50, 0.53) + (arc + drift * 0.018) / vec2(aspect, 1.0);
    blur = (0.001 + 0.007 * (0.5 + 0.5 * sin(angle))) * height;
  } else {
    vec3 model;
    float softness;
    if (chapter == 8) model = serviceFrond(t, lane, phase, drift, aspect, light, grain, softness);
    else model = disciplineCrystals(t, lane, phase, drift, aspect, light, softness);
    point = vec2(0.5 + uLocaleLayer.x * (model.x - 0.5), model.y);
    depth = model.z;
    blur = (0.00055 + abs(depth - 0.04) * 0.014 + softness) * height;
  }

  if (chapter == 6) {
    // A seeded depth for every particle keeps the field volumetric while it
    // turns, rather than collapsing a mirrored 2D field into a vertical line.
    vec3 field = turnY(vec3((point.x - 0.5) * aspect, point.y - 0.5, depth), uLocaleTurn);
    point = vec2(0.5) + field.xy / vec2(aspect, 1.0);
    blur += abs(sin(uLocaleTurn)) * abs(field.z) * height * 0.006;
  }
  if (chapter != 4)
    point += uCamera * (chapter == 6 ? 0.003 : 0.017) * mix(0.6, 1.2, phase);
  float size = max(0.60, height * mix(0.0011, 0.0031, phase * phase));
  return vec4(point * uResolution, size * grain, blur);
}

void main() {
  uint seed = hash(uint(gl_InstanceID) + 7u);
  float variation = random(seed ^ 0xa671u);
  float phase = random(seed ^ 0x5b71u);
  float age = fract(uTime / mix(6.5, 10.0, variation) + phase);
  float presence = smoothstep(0.0, 0.22, age) * (1.0 - smoothstep(0.62, 0.94, age));
  vec2 drift = wander(seed, mix(0.68, 1.18, variation));

  const float strengths[sceneCount] = float[sceneCount](1.0, 0.78, 0.65, 0.66, 0.69, 0.47, 0.29, 0.62, 0.89, 0.83);

  vec4 shape = vec4(0.0);
  vec3 glassTone = vec3(0.0);
  float opacity = 0.0;
  vec3 markTone = vec3(0.0);
  float markWeight = 0.0;
  for (int chapter = 0; chapter < sceneCount; chapter++) {
    float weight = uComposition[chapter];
    if (weight < 0.0001) continue;
    bool flask = chapter == 1 || chapter == 3;
    vec4 pose;
    float flaskLight = 1.0;
    float markLight = 1.0;
    float formationLight = 1.0;
    vec4 mark = vec4(-1.0);
    if (chapter == 6 && uContactArea.z > 0.0) {
      int width = textureSize(uContactAtlas, 0).x;
      mark = texelFetch(uContactAtlas, ivec2(gl_InstanceID % width, gl_InstanceID / width), 0);
    }
    if (flask) {
      vec3 flaskTone;
      pose = labFlask(chapter, seed, drift, flaskTone, flaskLight);
      glassTone += flaskTone * weight;
    } else if (mark.w >= 0.0) {
      pose = contactEmblem(mark, variation, drift, markTone, markLight);
      markWeight = weight;
    } else {
      if (chapter == 0) pose = helix(seed, variation, drift);
      else pose = formation(chapter, seed, drift, formationLight);
    }
    shape += pose * weight;
    float calmVisibility = smoothstep(0.25, 0.85, random(seed ^ 0xe2b7u));
    float shimmer = chapter == 6 ? (0.78 + 0.22 * sin(phase * tau + uTime * 0.17)) * calmVisibility
      : presence;
    if (flask) shimmer = mix(0.53, 1.0, presence) * flaskLight;
    float light = mark.w >= 0.0 ? markLight * mix(0.35, 1.0, presence) : shimmer * strengths[chapter];
    opacity += light * weight * (chapter == 8 || chapter == 9 ? formationLight : uLocaleLayer.w);
  }

  opacity *= mix(0.34, 0.97, random(seed ^ 0x4413u));
  // The near dust crosses the focal plane before the distant grains.
  // Anchored forms land exactly on their DOM targets at either end.
  float passage = sin(3.14159265 * uRouteDepth);
  vec2 focus = vec2(0.5 + 0.1 * cos(uLocaleTurn), 0.53) * uResolution;
  float parallax = mix(0.055, 0.23, variation * variation);
  shape.xy += (shape.xy - focus) * passage * parallax;
  shape.w += passage * parallax * uResolution.y * 0.028;
  opacity *= 1.0 - 0.18 * uRouteDepth;

  vec2 cursor = (uHover.xy * 0.5 + 0.5) * uResolution;
  vec2 distanceToCursor = (shape.xy - cursor) / (uResolution.y * 0.083);
  float glow = exp(-dot(distanceToCursor, distanceToCursor) * 1.8) * uHover.z
    * (1.0 - (uComposition[6] - 0.55 * markWeight) * 0.85 - (uComposition[1] + uComposition[3]) * 0.92);
  float extent = shape.z * 2.0 + shape.w * 1.24 + 2.0 + glow * 10.0;
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  vOffset = corner * extent;
  vParticle = vec4(shape.zw, opacity, random(seed ^ 0x73acu));
  vGlow = glow;
  float flaskWeight = uComposition[1] + uComposition[3];
  vLiquidPalette = uComposition[8] + uComposition[9] + markWeight;
  float warmth = variation * 0.33 * (1.0 - uComposition[0] - vLiquidPalette);
  vec3 sceneTone = mix(uParticleTone, vec3(1.0, 0.88, 0.63), warmth);
  vTone = mix(sceneTone * (1.0 - flaskWeight) + glassTone, markTone, markWeight);
  // Fully sleeping grains and the unbuilt shaft need no fragment work.
  gl_Position = opacity < 0.0001 ? vec4(2.0, 2.0, 0.0, 1.0)
    : vec4((shape.xy + vOffset) / uResolution * 2.0 - 1.0, 0.0, 1.0);
}
