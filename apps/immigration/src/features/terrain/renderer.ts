import { gsap } from 'gsap';
import {
  faqSphereChangeEvent,
  sceneTransitionDuration,
  sectionScenes,
} from '../landing/sections';
import { createDna, flaskLiquids, type ParticleOrientation } from './dna';
import {
  localeTransitionDuration,
  localeTransitionEase,
} from '../i18n/messages';
import vertexSource from './shaders/terrain.vert.glsl';
import fragmentSource from './shaders/terrain.frag.glsl';
import { createProgram } from './webgl-program';

const atmosphere = [
  { energy: 1, speed: 1, color: [0.018, 0.032, 0.068], tone: [1, 0.72, 0.29] },
  {
    energy: 0.51,
    speed: 0.75,
    color: [0.019, 0.062, 0.115],
    tone: [0.47, 0.73, 1],
  },
  {
    energy: 0.43,
    speed: 0.65,
    color: [0.028, 0.045, 0.105],
    tone: [0.48, 0.65, 1],
  },
  {
    energy: 0.34,
    speed: 0.52,
    color: [0.057, 0.039, 0.107],
    tone: [0.75, 0.6, 1],
  },
  {
    energy: 0.28,
    speed: 0.33,
    color: [0.014, 0.048, 0.096],
    tone: [0.47, 0.78, 1],
  },
  {
    energy: 0.24,
    speed: 0.29,
    color: [0.023, 0.053, 0.091],
    tone: [0.49, 0.8, 0.91],
  },
  {
    energy: 0.18,
    speed: 0.12,
    color: [0.02, 0.038, 0.074],
    tone: [0.62, 0.76, 1],
  },
  {
    energy: 0.39,
    speed: 0.57,
    color: [0.047, 0.035, 0.07],
    tone: [0.95, 0.65, 0.43],
  },
  {
    energy: 0.56,
    speed: 0.49,
    color: [0.007, 0.068, 0.068],
    tone: flaskLiquids.green,
  },
  {
    energy: 0.48,
    speed: 0.37,
    color: [0.055, 0.023, 0.092],
    tone: flaskLiquids.purple,
  },
] as const;

export function createTerrainRenderer(
  canvas: HTMLCanvasElement,
  onRender: () => void,
) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return;

  const program = createProgram(gl, vertexSource, fragmentSource);
  let dna: ReturnType<typeof createDna>;
  try {
    dna = createDna(gl);
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  }

  const resolution = gl.getUniformLocation(program, 'uResolution');
  const time = gl.getUniformLocation(program, 'uTime');
  const localeTurn = gl.getUniformLocation(program, 'uLocaleTurn');
  const pointerUniform = gl.getUniformLocation(program, 'uPointer');
  const lightUniform = gl.getUniformLocation(program, 'uAtmosphere');
  const energyUniform = gl.getUniformLocation(program, 'uWaveEnergy');
  const toneUniform = gl.getUniformLocation(program, 'uWaveTone');
  const tone = new Float32Array(3);
  const weights = atmosphere.map((_, index) => Number(index === 0));
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const hover = { x: 0, y: 0, strength: 0 };
  const tour = canvas.closest('.landing-tour');
  const labRegions = [
    tour?.querySelector('.pathway-scene'),
    canvas.closest('main')?.querySelector('.opportunity-scene'),
  ];
  const contactAnchor = canvas
    .closest('main')
    ?.querySelector('.contact-emblem');
  const contactArea = new Float32Array(3);
  const labAreas = new Float32Array(8);
  const faqButtons = Array.from(tour?.querySelectorAll('.faq-sphere') ?? []);
  const faqExpansion = [0, 0, 0, 0];
  const faqSpheres = new Float32Array(16);
  const startsRtl = document.documentElement.dir === 'rtl';
  const orientation: ParticleOrientation = {
    angle: startsRtl ? Math.PI : 0,
    ltrGrowth: Number(!startsRtl),
    rtlGrowth: Number(startsRtl),
    ltrDeparture: Number(startsRtl),
    rtlDeparture: Number(!startsRtl),
  };
  let orientationTween: gsap.core.Tween | undefined;
  let orientationTarget = orientation.angle;
  let hoverTarget = 0;
  let scene = 0;
  let morph: gsap.core.Tween | undefined;
  let faqTween: gsap.core.Tween | undefined;
  let frame = 0;
  let elapsed = 0;
  let waveTime = 0;
  let previous: number | undefined;
  let playing = false;
  let firstFrame = true;

  function sceneWeights() {
    return atmosphere.map((_, index) => Number(index === scene));
  }

  function requestFrame() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function updateFaqExpansion() {
    faqTween?.kill();
    const destination = faqExpansion.map((_, index) =>
      Number(faqButtons[index]?.getAttribute('aria-expanded') === 'true'),
    );
    if (playing) {
      faqTween = gsap.to(faqExpansion, {
        endArray: destination,
        duration: 0.68,
        ease: 'power3.inOut',
        paused: document.hidden,
      });
    } else {
      faqExpansion.splice(0, faqExpansion.length, ...destination);
    }
    requestFrame();
  }

  function trackAnchoredScenes() {
    if (
      scene === 1 ||
      scene === 3 ||
      scene === 4 ||
      scene === sectionScenes.contact
    )
      requestFrame();
  }

  function measureLabArea(index: number) {
    const labRegion = labRegions[index];
    if (!labRegion) return;
    const bounds = canvas.getBoundingClientRect();
    const rect = labRegion.getBoundingClientRect();
    const offset = index * 4;
    labAreas[offset] = (rect.left - bounds.left) / bounds.width;
    labAreas[offset + 1] = 1 - (rect.bottom - bounds.top) / bounds.height;
    labAreas[offset + 2] = rect.width / bounds.width;
    labAreas[offset + 3] = rect.height / bounds.height;
  }

  function measureFaqSpheres() {
    const bounds = canvas.getBoundingClientRect();
    faqButtons.forEach((button, index) => {
      const rect = button.getBoundingClientRect();
      const offset = index * 4;
      faqSpheres[offset] =
        (rect.left + rect.width * 0.5 - bounds.left) / bounds.width;
      faqSpheres[offset + 1] =
        1 - (rect.top + rect.height * 0.5 - bounds.top) / bounds.height;
      faqSpheres[offset + 2] =
        (Math.min(rect.width, rect.height) * 0.405) / bounds.height;
      faqSpheres[offset + 3] = faqExpansion[index] ?? 0;
    });
  }

  function draw(now: number) {
    frame = 0;
    if (!gl || gl.isContextLost()) return;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;

    const scale = Math.min(
      window.devicePixelRatio,
      1.75,
      Math.sqrt(1_600_000 / (width * height)),
    );
    const pixelWidth = Math.max(1, Math.round(width * scale));
    const pixelHeight = Math.max(1, Math.round(height * scale));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    let energy = 0;
    let speed = 0;
    let red = 0;
    let green = 0;
    let blue = 0;
    let toneRed = 0;
    let toneGreen = 0;
    let toneBlue = 0;
    atmosphere.forEach((level, index) => {
      const weight = weights[index] ?? 0;
      energy += level.energy * weight;
      speed += level.speed * weight;
      red += level.color[0] * weight;
      green += level.color[1] * weight;
      blue += level.color[2] * weight;
      toneRed += level.tone[0] * weight;
      toneGreen += level.tone[1] * weight;
      toneBlue += level.tone[2] * weight;
    });
    tone[0] = toneRed;
    tone[1] = toneGreen;
    tone[2] = toneBlue;

    if (playing && previous !== undefined) {
      const delta = Math.min(now - previous, 50) / 1000;
      elapsed += delta;
      waveTime += delta * speed;
      const ease = 1 - Math.exp(-delta * 5);
      pointer.x += (target.x - pointer.x) * ease;
      pointer.y += (target.y - pointer.y) * ease;
      if (hoverTarget) {
        const labWeight = (weights[1] ?? 0) + (weights[3] ?? 0);
        const follow = 1 - Math.exp(-delta * (18 - 11 * labWeight));
        hover.x += (target.x - hover.x) * follow;
        hover.y += (target.y - hover.y) * follow;
      }
      hover.strength += (hoverTarget - hover.strength) * ease;
    }
    previous = playing ? now : undefined;

    gl.useProgram(program);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    gl.uniform2f(pointerUniform, pointer.x * energy, pointer.y * energy);
    gl.uniform1f(time, waveTime);
    gl.uniform1f(localeTurn, orientation.angle);
    gl.uniform3f(lightUniform, red, green, blue);
    gl.uniform1f(energyUniform, energy);
    gl.uniform3fv(toneUniform, tone);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((weights[1] ?? 0) > 0.0001) measureLabArea(0);
    if ((weights[3] ?? 0) > 0.0001) measureLabArea(1);
    if ((weights[4] ?? 0) > 0.0001) measureFaqSpheres();
    if (contactAnchor && (weights[sectionScenes.contact] ?? 0) > 0.0001) {
      const rect = contactAnchor.getBoundingClientRect();
      const bounds = canvas.getBoundingClientRect();
      contactArea[0] =
        (rect.left + rect.width / 2 - bounds.left) / bounds.width;
      contactArea[1] =
        1 - (rect.top + rect.height / 2 - bounds.top) / bounds.height;
      contactArea[2] = Math.min(rect.width, rect.height) / bounds.height;
    }
    dna.draw(
      canvas.width,
      canvas.height,
      elapsed,
      pointer,
      hover,
      weights,
      faqSpheres,
      labAreas,
      contactArea,
      tone,
      orientation,
    );
    canvas.dataset.dnaTurn = orientation.angle.toFixed(4);
    if (firstFrame) {
      firstFrame = false;
      onRender();
    }
    if (playing) requestFrame();
  }

  function movePointer(event: PointerEvent) {
    if (!playing || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height || event.clientY < bounds.top) {
      resetPointer();
      return;
    }
    target.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    target.y = 1 - ((event.clientY - bounds.top) / bounds.height) * 2;
    if (!hoverTarget) {
      hover.x = target.x;
      hover.y = target.y;
    }
    hoverTarget = 1;
  }

  function resetPointer() {
    target.x = 0;
    target.y = 0;
    hoverTarget = 0;
  }

  function visibilityChanged() {
    previous = undefined;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      morph?.pause();
      faqTween?.pause();
      return;
    }
    if (playing) {
      morph?.resume();
      faqTween?.resume();
    }
    requestFrame();
  }

  const resize = new ResizeObserver(requestFrame);
  resize.observe(canvas);
  if (contactAnchor) resize.observe(contactAnchor);
  labRegions.forEach((region) => {
    if (region) resize.observe(region);
  });
  window.addEventListener('pointermove', movePointer, { passive: true });
  window.addEventListener('scroll', trackAnchoredScenes, {
    passive: true,
    capture: true,
  });
  window.addEventListener(faqSphereChangeEvent, updateFaqExpansion);
  document.documentElement.addEventListener('pointerleave', resetPointer);
  document.addEventListener('visibilitychange', visibilityChanged);
  requestFrame();

  return {
    setDirection(rtl: boolean, animate = true) {
      const next = rtl ? Math.PI : 0;
      if (next === orientationTarget && (animate || orientation.angle === next))
        return;
      orientationTarget = next;
      orientationTween?.kill();
      const growth = rtl ? 'rtlGrowth' : 'ltrGrowth';
      const departure = rtl ? 'rtlDeparture' : 'ltrDeparture';
      const outgoing = rtl ? 'ltrDeparture' : 'rtlDeparture';
      // Restart a fully vanished copy at its root. If the switch reverses
      // mid-growth or mid-fracture, continue from the geometry on screen.
      if (orientation[departure] === 1) {
        orientation[growth] = 0;
        orientation[departure] = 0;
      }
      const destination = {
        angle: next,
        [growth]: 1,
        [departure]: 0,
        [outgoing]: 1,
      };
      if (!animate) {
        Object.assign(orientation, destination);
        requestFrame();
        return;
      }
      orientationTween = gsap.to(orientation, {
        ...destination,
        duration: localeTransitionDuration,
        ease: localeTransitionEase,
        onUpdate: requestFrame,
        onComplete: requestFrame,
      });
    },
    setScene(next: number) {
      if (next === scene || !atmosphere[next]) return;
      scene = next;
      morph?.kill();
      const destination = sceneWeights();
      if (!playing) {
        weights.splice(0, weights.length, ...destination);
      } else {
        morph = gsap.to(weights, {
          endArray: destination,
          duration: sceneTransitionDuration,
          ease: 'power2.inOut',
          paused: document.hidden,
        });
      }
      requestFrame();
    },
    setPlaying(value: boolean) {
      playing = value;
      previous = undefined;
      if (!value) {
        morph?.kill();
        morph = undefined;
        weights.splice(0, weights.length, ...sceneWeights());
        resetPointer();
        hover.strength = 0;
        updateFaqExpansion();
      }
      requestFrame();
    },
    dispose() {
      resize.disconnect();
      window.removeEventListener('pointermove', movePointer);
      window.removeEventListener('scroll', trackAnchoredScenes, true);
      window.removeEventListener(faqSphereChangeEvent, updateFaqExpansion);
      document.documentElement.removeEventListener(
        'pointerleave',
        resetPointer,
      );
      document.removeEventListener('visibilitychange', visibilityChanged);
      morph?.kill();
      faqTween?.kill();
      orientationTween?.kill();
      cancelAnimationFrame(frame);
      dna.dispose();
      gl.deleteProgram(program);
    },
  };
}
