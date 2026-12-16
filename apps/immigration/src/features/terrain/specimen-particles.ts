import { contactAtlasWidth, createContactAtlas } from './contact-particles';

type Point = [number, number, number];
type Surface = (u: number, v: number, detail: number) => Point;
type Part = [weight: number, light: number, surface: Surface];
const tau = 2 * Math.PI;

function unitSphere(u: number, v: number): Point {
  const y = 2 * u - 1;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  return [r * Math.cos(tau * v), y, r * Math.sin(tau * v)];
}

function ellipsoid(center: Point, radii: Point): Surface {
  return (u, v) => {
    const [x, y, z] = unitSphere(u, v);
    return [
      center[0] + x * radii[0],
      center[1] + y * radii[1],
      center[2] + z * radii[2],
    ];
  };
}

// A hollow sleeve concentrates grains at its two rims. The same local frame
// also supports the pinched, paired protein domains of the antibody.
function sleeve(a: Point, b: Point, radius: number, domains = 0): Surface {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const length = Math.hypot(dx, dy, dz),
    xy = Math.hypot(dx, dy);
  const nx = xy ? -dy / xy : 1,
    ny = xy ? dx / xy : 0;
  const bx = (-dz * ny) / length,
    by = (dz * nx) / length,
    bz = (dx * ny - dy * nx) / length;
  return (u, v, detail) => {
    const t = domains ? u : detail < 0.13 ? 0 : detail < 0.26 ? 1 : u;
    const theta = v * tau;
    const lobe = domains
      ? 0.23 + 0.77 * Math.pow(Math.abs(Math.sin(t * Math.PI * domains)), 0.62)
      : 1;
    const r =
      radius * lobe * (domains ? 1 + 0.12 * Math.cos(3 * theta + 5 * t) : 1);
    const n = r * Math.cos(theta),
      k = r * Math.sin(theta);
    return [
      a[0] + dx * t + n * nx + k * bx,
      a[1] + dy * t + n * ny + k * by,
      a[2] + dz * t + k * bz,
    ];
  };
}

// Rounded rectangular slabs for the slide, metal stage and weighted foot.
function plate(center: Point, size: Point): Surface {
  return (u, v, detail) => {
    const angle = tau * u,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const face = detail < 0.24;
    const r = face ? Math.sqrt(v) : 1;
    const level = face ? 1 : detail < 0.49 ? -1 : detail < 0.73 ? 1 : 2 * v - 1;
    const bevel = 1 - 0.045 * Math.abs(level);
    return [
      center[0] +
        Math.sign(c) * Math.pow(Math.abs(c), 0.5) * size[0] * r * bevel,
      center[1] + level * size[1],
      center[2] +
        Math.sign(s) * Math.pow(Math.abs(s), 0.5) * size[2] * r * bevel,
    ];
  };
}

const microscope: Part[] = [
  [15, 0.87, plate([-0.025, -0.437, 0], [0.326, 0.037, 0.18])],
  [4, 0.64, plate([-0.025, -0.478, 0], [0.296, 0.014, 0.155])],
  [
    22,
    1,
    (t, v) => {
      // Swept C-shaped arm leaves open space around the slide and objectives.
      const s = 1 - t;
      const x =
        s * s * s * 0.095 +
        3 * s * s * t * 0.48 +
        3 * s * t * t * 0.32 +
        t * t * t * -0.047;
      const y =
        s * s * s * -0.414 +
        3 * s * s * t * -0.065 +
        3 * s * t * t * 0.355 +
        t * t * t * 0.312;
      const dx = 3 * (s * s * 0.385 + 2 * s * t * -0.16 + t * t * -0.367);
      const dy = 3 * (s * s * 0.349 + 2 * s * t * 0.42 + t * t * -0.043);
      const edge =
        ((0.04 + 0.019 * s) * Math.cos(tau * v)) / Math.hypot(dx, dy);
      return [x - dy * edge, y + dx * edge, 0.048 * Math.sin(tau * v)];
    },
  ],
  [12, 1, sleeve([-0.136, 0.114, 0], [-0.005, 0.405, 0], 0.057)],
  [4, 0.74, sleeve([-0.005, 0.405, 0], [0.037, 0.486, 0], 0.036)],
  [5, 1, sleeve([0.029, 0.47, 0], [0.049, 0.516, 0], 0.056)],
  [6, 0.88, ellipsoid([-0.137, 0.105, 0], [0.091, 0.041, 0.078])],
  [4, 1, sleeve([-0.157, 0.08, 0], [-0.167, -0.047, 0.005], 0.028)],
  [3, 0.84, sleeve([-0.103, 0.083, 0.027], [-0.049, -0.001, 0.054], 0.023)],
  [3, 0.84, sleeve([-0.192, 0.094, -0.014], [-0.243, 0.034, -0.03], 0.023)],
  [10, 0.91, plate([-0.083, -0.106, 0], [0.226, 0.016, 0.14])],
  [3, 0.69, plate([-0.145, -0.082, 0], [0.099, 0.005, 0.044])],
  [3, 0.73, sleeve([-0.139, -0.13, 0], [-0.139, -0.181, 0], 0.065)],
  [4, 0.85, sleeve([-0.14, -0.398, 0], [-0.14, -0.339, 0], 0.081)],
  [6, 1, sleeve([0.257, 0.049, 0], [0.257, 0.049, 0.11], 0.074)],
  [3, 0.77, sleeve([0.257, 0.049, 0.103], [0.257, 0.049, 0.14], 0.038)],
];

const antibody: Part[] = [];
for (const side of [-1, 1]) {
  antibody.push(
    [
      20,
      1,
      sleeve([0.072 * side, -0.69, 0], [0.058 * side, -0.074, 0.018], 0.067, 2),
    ],
    [
      4,
      0.8,
      sleeve([0.058 * side, -0.074, 0.018], [0.12 * side, 0.1, 0.017], 0.026),
    ],
    [
      21,
      1,
      sleeve([0.12 * side, 0.1, 0.017], [0.52 * side, 0.62, 0.065], 0.068, 2),
    ],
    [
      16,
      0.8,
      sleeve(
        [0.265 * side, 0.122, 0.015],
        [0.62 * side, 0.554, 0.06],
        0.058,
        2,
      ),
    ],
  );
}
antibody.push([
  2,
  0.78,
  sleeve([-0.082, -0.029, 0], [0.082, -0.029, 0], 0.015),
]);

const virus: Part[] = [
  [48, 0.85, ellipsoid([0, 0, 0], [0.66, 0.66, 0.66])],
  [
    35,
    1,
    (u, v, detail) => {
      // Evenly spaced stalks, each with a small rounded head.
      const spike = Math.min(35, Math.floor(u * 36)),
        axis = unitSphere((spike + 0.5) / 36, spike * 0.618034);
      const head = detail > 0.52,
        reach = head ? 0.98 : 0.65 + 0.33 * v;
      const bead = unitSphere(v, detail * 6.37),
        radius = head ? 0.071 : 0.022;
      return [
        axis[0] * reach + bead[0] * radius,
        axis[1] * reach + bead[1] * radius,
        axis[2] * reach + bead[2] * radius,
      ];
    },
  ],
];
const rod: Part[] = [
  [
    62,
    0.94,
    (u, v) => {
      const [x, y, z] = unitSphere(u, v);
      const along = x * 0.78 + 0.4 * Math.tanh(x * 4);
      return [along, y * 0.42 + 0.13 * Math.cos(along * 2), z * 0.43];
    },
  ],
  [
    15,
    0.73,
    (u, v) => [
      1.82 * u - 0.91,
      0.13 * Math.sin(u * tau * 2.7) + 0.085 * Math.cos(u * 4),
      0.15 * Math.cos(u * tau * 2.7) + 0.02 * v,
    ],
  ],
  [
    16,
    1.3,
    (u, v) => {
      const side = v < 0.5 ? -1 : 1;
      return [
        side * (1.08 + 0.91 * u),
        -0.04 + 0.22 * Math.sin(u * 6.8 + side * 0.3) * u,
        0.12 * Math.sin(u * 4.3),
      ];
    },
  ],
];
const ciliate: Part[] = [
  [
    50,
    0.86,
    (u, v) => {
      const [x, y, z] = unitSphere(u, v);
      return [
        x * 1.12,
        y * (0.49 - 0.16 * x) + 0.18 * x * x,
        z * (0.43 - 0.1 * x),
      ];
    },
  ],
  [
    27,
    1.22,
    (u, v, detail) => {
      const root = (Math.floor(u * 42) * tau) / 42,
        c = Math.cos(root),
        s = Math.sin(root);
      return [
        1.12 * c + v * (0.15 * c - 0.08 * s),
        s * (0.49 - 0.16 * c) + 0.18 * c * c + 0.17 * v * s,
        0.055 * (detail - 0.5),
      ];
    },
  ],
  [13, 0.95, ellipsoid([-0.21, 0.015, 0.12], [0.23, 0.18, 0.16])],
  [5, 0.73, ellipsoid([0.48, 0.11, 0.08], [0.103, 0.103, 0.1])],
];
const organisms = [virus, rod, ciliate];

// Sampling happens once per GL context. Every instance keeps the same material
// coordinate through section morphs, language changes and animation reversals.
function sampler(parts: Part[]) {
  const total = parts.reduce((sum, p) => sum + p[0], 0);
  return (out: Float32Array, offset: number, random: () => number) => {
    let pick = random() * total;
    let part = parts[0]!;
    for (const candidate of parts) {
      part = candidate;
      pick -= part[0];
      if (pick < 0) break;
    }
    out.set(part[2](random(), random(), random()), offset);
    out[offset + 3] = part[1];
  };
}

export function createParticleAtlas(count: number) {
  const contact = createContactAtlas(count);
  const data = new Float32Array(contact.length * 4);
  data.set(contact);
  const scope = sampler(microscope),
    protein = sampler(antibody),
    cells = organisms.map(sampler);
  let seed = 0x9a60ac13;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < count; i++) {
    const offset = i * 4;
    scope(data, contact.length + offset, random);
    protein(data, 2 * contact.length + offset, random);
    cells[i % 3]!(data, 3 * contact.length + offset, random);
  }
  return {
    data,
    width: contactAtlasWidth,
    height: data.length / (4 * contactAtlasWidth),
  };
}
