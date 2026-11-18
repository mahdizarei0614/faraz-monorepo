import vertexSource from './shaders/terrain.vert.glsl';
import fragmentSource from './shaders/terrain.frag.glsl';

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not allocate a shader.');

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  const message = gl.getShaderInfoLog(shader);
  gl.deleteShader(shader);
  throw new Error(message ?? 'Shader compilation failed.');
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) throw new Error('Could not allocate a WebGL program.');

  const shaders: WebGLShader[] = [];
  try {
    shaders.push(compile(gl, gl.VERTEX_SHADER, vertexSource));
    shaders.push(compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(
        gl.getProgramInfoLog(program) ?? 'Shader linking failed.',
      );
    }
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    for (const shader of shaders) gl.deleteShader(shader);
  }
}

export function createTerrainRenderer(
  canvas: HTMLCanvasElement,
  onRender: () => void,
) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return;

  const program = createProgram(gl);
  gl.useProgram(program);
  const resolution = gl.getUniformLocation(program, 'uResolution');
  const time = gl.getUniformLocation(program, 'uTime');
  const pointer = gl.getUniformLocation(program, 'uPointer');
  let x = 0;
  let y = 0;
  let frame = 0;
  let elapsed = 0;
  let previous: number | undefined;
  let playing = false;

  function requestFrame() {
    if (!frame) frame = requestAnimationFrame(draw);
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

    if (playing && previous !== undefined)
      elapsed += Math.min(now - previous, 50) / 1000;
    previous = playing ? now : undefined;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    gl.uniform2f(pointer, x, y);
    gl.uniform1f(time, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    onRender();
    if (playing) requestFrame();
  }

  function movePointer(event: PointerEvent) {
    if (!playing) return;
    const bounds = canvas.getBoundingClientRect();
    x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    y = 1 - ((event.clientY - bounds.top) / bounds.height) * 2;
  }

  const resize = new ResizeObserver(requestFrame);
  resize.observe(canvas);
  canvas.addEventListener('pointermove', movePointer);
  requestFrame();

  return {
    setPlaying(value: boolean) {
      playing = value;
      previous = undefined;
      requestFrame();
    },
    dispose() {
      resize.disconnect();
      canvas.removeEventListener('pointermove', movePointer);
      cancelAnimationFrame(frame);
      gl.deleteProgram(program);
    },
  };
}
