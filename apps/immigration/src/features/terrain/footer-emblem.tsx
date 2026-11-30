'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { createProgram } from './webgl-program';
import vertexSource from './shaders/terrain.vert.glsl';
import fragmentSource from './shaders/footer-emblem.frag.glsl';

function prepare(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
  });
  if (!gl) return;
  const program = createProgram(gl, vertexSource, fragmentSource);
  const texture = gl.createTexture();
  if (!texture) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.uniform2f(
    gl.getUniformLocation(program, 'uSize'),
    canvas.width,
    canvas.height,
  );
  const time = gl.getUniformLocation(program, 'uTime');
  return {
    draw(elapsed: number) {
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

export function FooterEmblem() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !image || !container) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let renderer: ReturnType<typeof prepare>;
    let visible = false;
    let unavailable = false;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;

    function animate(now: number) {
      if (!renderer) return;
      if (!previous || now - previous >= 1000 / 30) {
        if (previous) elapsed += Math.min(now - previous, 100) / 1000;
        previous = now;
        renderer.draw(elapsed);
      }
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (motion.matches || unavailable) {
        container?.removeAttribute('data-rendered');
        return;
      }
      if (!visible || document.hidden || !image?.naturalWidth || !canvas)
        return;
      try {
        renderer ??= prepare(canvas, image);
      } catch {
        // The static seal remains available if this device cannot compile the shader.
      }
      if (!renderer) {
        unavailable = true;
        return;
      }
      animate(performance.now());
      container?.setAttribute('data-rendered', '');
    }
    function lost(event: Event) {
      event.preventDefault();
      renderer = undefined;
      unavailable = true;
      sync();
    }
    function restored() {
      unavailable = false;
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });
    observer.observe(canvas);
    image.addEventListener('load', sync);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      image.removeEventListener('load', sync);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      container.removeAttribute('data-rendered');
      renderer?.dispose();
    };
  }, []);

  return (
    <span className="footer-emblem" aria-hidden="true">
      <Image
        ref={imageRef}
        src="/images/faraz-footer.png"
        alt=""
        width={256}
        height={256}
        unoptimized
      />
      <canvas ref={canvasRef} width={192} height={192} />
    </span>
  );
}
