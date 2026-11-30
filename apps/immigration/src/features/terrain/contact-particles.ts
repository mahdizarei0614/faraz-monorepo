import markRuns from './faraz-mark-runs.json';
import landRuns from './earth-land-runs.json';

// Each latitude row stores half-open runs of land samples from west to east.
// Coastlines: Natural Earth 1:110m land, v5.1.2 (public domain).
// https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson
export const contactAtlasWidth = 64;

export function createContactAtlas(instanceCount: number) {
  const points: number[] = [];
  let state = 92741;
  function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  function add(x: number, y: number, z: number, kind: number) {
    points.push(x, y, z, kind);
  }

  // The staggered longitude counts keep the particle spacing even at the poles.
  landRuns.forEach((runs, row) => {
    const latitude = ((row + 0.5) / landRuns.length - 0.5) * Math.PI;
    const bandRadius = Math.cos(latitude);
    const count = Math.round(landRuns.length * 2 * bandRadius);
    let edge = 0;
    for (let column = 0; column < count; column++) {
      while (column >= (runs[edge] ?? Infinity)) edge++;
      const land = edge % 2 === 1;
      if (!land && (row % 3 !== 0 || column % 3 !== 0)) continue;
      const longitude = ((column + (row % 2) / 2) / count - 0.5) * Math.PI * 2;
      add(
        Math.sin(longitude) * bandRadius,
        Math.sin(latitude),
        Math.cos(longitude) * bandRadius,
        land ? 1 : 0,
      );
    }
  });

  // Horizontal spans traced from the figures and crescents of the official
  // Faraz mark. Each triple is an ink, an inclusive start and an exclusive end
  // in the 256-unit artwork. Staggering the dots preserves the negative space.
  markRuns.forEach((spans, row) => {
    const rowHeight = 256 / markRuns.length;
    for (let i = 0; i < spans.length; i += 3) {
      const kind = spans[i]!;
      const start = spans[i + 1]!;
      const width = spans[i + 2]! - start;
      const count = Math.max(1, Math.round(width / 3.75));
      for (let j = 0; j < count; j++) {
        const phase = (row % 2 ? 0.66 : 0.34) + (random() - 0.5) * 0.44;
        const x = start + ((j + phase) * width) / count;
        const y = (row + 0.5 + (random() - 0.5) * 0.56) * rowHeight;
        add((x - 128) / 122, (128 - y) / 122, 0, kind);
      }
    }
  });
  // Every fourth instance continues through the quiet background field.
  // Sample the full mark and map evenly with the remaining scene particles.
  const rows = Math.ceil(instanceCount / contactAtlasWidth);
  const atlas = new Float32Array(rows * contactAtlasWidth * 4);
  const markCount = instanceCount - Math.ceil(instanceCount / 4);
  let sample = 0;
  for (let i = 0; i < instanceCount; i++) {
    if (i % 4 === 0) {
      atlas[i * 4 + 3] = -1;
      continue;
    }
    const offset =
      Math.floor(((sample++ + random()) / markCount) * (points.length / 4)) * 4;
    atlas.set(points.slice(offset, offset + 4), i * 4);
  }
  return atlas;
}
