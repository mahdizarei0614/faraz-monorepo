import vertexSource from './shaders/dna.vert.glsl';
import fragmentSource from './shaders/dna.frag.glsl';
import { contactAtlasWidth, createContactAtlas } from './contact-particles';
import type { ParticleMotion } from './particle-motion';
import { sectionScenes } from '../landing/sections';
import { createProgram } from './webgl-program';

type Pointer = { x: number; y: number };
type Hover = Pointer & { strength: number };

const visibleJoins = 18;
const overhangJoins = 8;
const strandDensity = 1480;
const joinDensity = 18;
const particleCount =
  strandDensity * 2 + (visibleJoins + overhangJoins * 2) * joinDensity;

export const flaskLiquids = {
  green: [0.11, 0.97, 0.87],
  purple: [0.82, 0.43, 1],
} as const;

export function createDna(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, vertexSource, fragmentSource);
  const resolution = gl.getUniformLocation(program, 'uResolution');
  const time = gl.getUniformLocation(program, 'uTime');
  const routeDepth = gl.getUniformLocation(program, 'uRouteDepth');
  const localeTurn = gl.getUniformLocation(program, 'uLocaleTurn');
  const localeLayer = gl.getUniformLocation(program, 'uLocaleLayer');
  const camera = gl.getUniformLocation(program, 'uCamera');
  const pointer = gl.getUniformLocation(program, 'uHover');
  const composition = gl.getUniformLocation(program, 'uComposition[0]');
  const faq = gl.getUniformLocation(program, 'uFaqSpheres[0]');
  const lab = gl.getUniformLocation(program, 'uLabAreas[0]');
  const contact = gl.getUniformLocation(program, 'uContactArea');
  const atlas = gl.createTexture();
  if (!atlas) {
    gl.deleteProgram(program);
    throw new Error('Could not allocate the contact particle atlas.');
  }
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA32F,
    contactAtlasWidth,
    Math.ceil(particleCount / contactAtlasWidth),
    0,
    gl.RGBA,
    gl.FLOAT,
    createContactAtlas(particleCount),
  );
  const particleTone = gl.getUniformLocation(program, 'uParticleTone');
  const density = gl.getUniformLocation(program, 'uDensity');
  gl.useProgram(program);
  gl.uniform3f(
    gl.getUniformLocation(program, 'uGreenLiquid'),
    ...flaskLiquids.green,
  );
  gl.uniform3f(
    gl.getUniformLocation(program, 'uPurpleLiquid'),
    ...flaskLiquids.purple,
  );
  gl.uniform4i(
    density,
    visibleJoins,
    overhangJoins,
    strandDensity,
    joinDensity,
  );

  function drawLayer(
    facing: number,
    growth: number,
    departure: number,
    fieldWeight: number,
  ) {
    gl.uniform4f(localeLayer, facing, growth, departure, fieldWeight);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, particleCount);
  }

  return {
    draw(
      width: number,
      height: number,
      elapsed: number,
      orbit: Pointer,
      hover: Hover,
      weights: number[],
      spheres: Float32Array,
      labAreas: Float32Array,
      contactArea: Float32Array,
      tone: Float32Array,
      orientation: ParticleMotion,
      depth: number,
    ) {
      gl.useProgram(program);
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(time, elapsed);
      gl.uniform1f(routeDepth, depth);
      gl.uniform1f(localeTurn, orientation.angle);
      gl.uniform2f(camera, orbit.x, orbit.y);
      gl.uniform3f(pointer, hover.x, hover.y, hover.strength);
      gl.uniform1fv(composition, weights);
      gl.uniform4fv(faq, spheres);
      gl.uniform4fv(lab, labAreas);
      gl.uniform3fv(contact, contactArea);
      gl.uniform3fv(particleTone, tone);

      // Each instance is a soft particle. Additive light accumulates along
      // the dense strands and also lets bokeh overlap without depth sorting.
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      const rtl = orientation.turn.value;
      const growsInPlace =
        (weights[sectionScenes.services] ?? 0) > 0.0001 ||
        (weights[sectionScenes.disciplines] ?? 0) > 0.0001;
      if (growsInPlace) {
        // Only a language switch in these two scenes needs both silhouettes.
        // Shared formations keep their total brightness during a section change.
        if (rtl < 1 || orientation.ltr.release < 1)
          drawLayer(
            1,
            orientation.ltr.growth.value,
            orientation.ltr.release,
            1 - rtl,
          );
        if (rtl > 0 || orientation.rtl.release < 1)
          drawLayer(
            -1,
            orientation.rtl.growth.value,
            orientation.rtl.release,
            rtl,
          );
      } else {
        drawLayer(1, 1, 0, 1);
      }
      gl.disable(gl.BLEND);
    },
    dispose() {
      gl.deleteTexture(atlas);
      gl.deleteProgram(program);
    },
  };
}
