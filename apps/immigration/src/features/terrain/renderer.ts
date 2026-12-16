import { gsap } from 'gsap';
import {
  faqSphereChangeEvent,
  sceneTransitionDuration,
  sectionScenes,
} from '../landing/sections';
import { createDna, flaskLiquids } from './dna';
import { ParticleMotion } from './particle-motion';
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
  initialPage: HTMLElement,
  initialScene: number,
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
  const routeDepth = gl.getUniformLocation(program, 'uRouteDepth');
  const localeTurn = gl.getUniformLocation(program, 'uLocaleTurn');
  const pointerUniform = gl.getUniformLocation(program, 'uPointer');
  const lightUniform = gl.getUniformLocation(program, 'uAtmosphere');
  const energyUniform = gl.getUniformLocation(program, 'uWaveEnergy');
  const toneUniform = gl.getUniformLocation(program, 'uWaveTone');
  const tone = new Float32Array(3);
  let scene = initialScene;
  const weights = sceneWeights();
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const hover = { x: 0, y: 0, strength: 0 };
  let page = initialPage;
  function findAnchors(root: HTMLElement) {
    return {
      labs: [
        root.querySelector('.pathway-scene'),
        root.querySelector('.opportunity-scene'),
      ],
      contact: root.querySelector('.contact-emblem'),
      spheres: Array.from(
        root.querySelectorAll('.faq-sphere, .roadmap-grid .reading-panel'),
      ),
    };
  }
  let anchors = findAnchors(page);
  // Snapshot normalized coordinates so a route can be reversed mid-flight.
  const geometry = new Float32Array(27);
  const contactArea = geometry.subarray(0, 3);
  const labAreas = geometry.subarray(3, 11);
  const faqSpheres = geometry.subarray(11);
  const fromGeometry = geometry.slice();
  const drawn = geometry.slice();
  const drawnContact = drawn.subarray(0, 3);
  const drawnLabs = drawn.subarray(3, 11);
  const drawnSpheres = drawn.subarray(11);
  const faqExpansion = [0, 0, 0, 0];
  const camera = {
    depth: Number(!page.matches('.landing-tour')),
    anchorMix: 1,
  };
  let travel: gsap.core.Tween | undefined;
  const orientation = new ParticleMotion(
    document.documentElement.dir === 'rtl',
  );
  let hoverTarget = 0;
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

  function settleScene() {
    morph?.kill();
    morph = undefined;
    weights.splice(0, weights.length, ...sceneWeights());
  }

  function settleCamera() {
    travel?.kill();
    camera.anchorMix = 1;
    camera.depth = Number(!page.matches('.landing-tour'));
  }

  function restorePage(event: PageTransitionEvent) {
    if (!event.persisted) return;
    // The browser may have frozen this canvas halfway through a page turn.
    settleCamera();
    settleScene();
    requestFrame();
  }

  function requestFrame() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function updateFaqExpansion() {
    faqTween?.kill();
    const destination = faqExpansion.map((_, index) =>
      Number(anchors.spheres[index]?.getAttribute('aria-expanded') === 'true'),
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
    const labRegion = anchors.labs[index];
    if (!labRegion) {
      if (index === 0 && scene === sectionScenes.pathways)
        labAreas.set([0.06, 0.23, 0.88, 0.6], 0);
      return;
    }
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
    anchors.spheres.forEach((button, index) => {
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
      orientation.advance(delta);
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
    gl.uniform1f(routeDepth, camera.depth);
    gl.uniform3f(lightUniform, red, green, blue);
    gl.uniform1f(energyUniform, energy);
    gl.uniform3fv(toneUniform, tone);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((weights[1] ?? 0) > 0.0001) measureLabArea(0);
    if ((weights[3] ?? 0) > 0.0001) measureLabArea(1);
    if ((weights[4] ?? 0) > 0.0001) measureFaqSpheres();
    if (anchors.contact && (weights[sectionScenes.contact] ?? 0) > 0.0001) {
      const rect = anchors.contact.getBoundingClientRect();
      const bounds = canvas.getBoundingClientRect();
      contactArea[0] =
        (rect.left + rect.width / 2 - bounds.left) / bounds.width;
      contactArea[1] =
        1 - (rect.top + rect.height / 2 - bounds.top) / bounds.height;
      contactArea[2] = Math.min(rect.width, rect.height) / bounds.height;
    }
    for (let i = 0; i < geometry.length; i++) {
      drawn[i] =
        fromGeometry[i]! + (geometry[i]! - fromGeometry[i]!) * camera.anchorMix;
    }
    dna.draw(
      canvas.width,
      canvas.height,
      elapsed,
      pointer,
      hover,
      weights,
      drawnSpheres,
      drawnLabs,
      drawnContact,
      tone,
      orientation,
      camera.depth,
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
      travel?.pause();
      morph?.pause();
      faqTween?.pause();
      return;
    }
    if (playing) {
      travel?.resume();
      morph?.resume();
      faqTween?.resume();
    }
    requestFrame();
  }

  const resize = new ResizeObserver(requestFrame);
  function observeAnchors() {
    resize.disconnect();
    resize.observe(canvas);
    for (const element of [
      ...anchors.labs,
      ...anchors.spheres,
      anchors.contact,
    ])
      if (element) resize.observe(element);
  }
  observeAnchors();
  window.addEventListener('pageshow', restorePage);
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
      orientation.setDirection(rtl, animate && playing);
      requestFrame();
    },
    setPage(nextPage: HTMLElement, next: number) {
      if (nextPage !== page) {
        page = nextPage;
        anchors = findAnchors(page);
        observeAnchors();
        updateFaqExpansion();
        fromGeometry.set(drawn);
        travel?.kill();
        const depth = Number(!page.matches('.landing-tour'));
        if (playing && !firstFrame) {
          camera.anchorMix = 0;
          travel = gsap.to(camera, {
            depth,
            anchorMix: 1,
            duration: 0.94,
            ease: 'power2.inOut',
            paused: document.hidden,
          });
        } else {
          camera.depth = depth;
          camera.anchorMix = 1;
        }
        requestFrame();
      }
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
      if (value === playing) return;
      playing = value;
      previous = undefined;
      if (!value) {
        orientation.setDirection(document.documentElement.dir === 'rtl', false);
        settleCamera();
        settleScene();
        resetPointer();
        hover.strength = 0;
        updateFaqExpansion();
      }
      requestFrame();
    },
    dispose() {
      travel?.kill();
      resize.disconnect();
      window.removeEventListener('pageshow', restorePage);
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
      cancelAnimationFrame(frame);
      dna.dispose();
      gl.deleteProgram(program);
    },
  };
}
