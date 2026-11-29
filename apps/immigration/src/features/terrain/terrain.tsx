'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createTerrainRenderer } from './renderer';
import { useLocale } from '../i18n/locale-provider';

const motionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

export function Terrain({ scene }: { scene: number }) {
  const { t } = useLocale();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createTerrainRenderer>>(undefined);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
  const [preference, setPreference] = useState<boolean>();
  const [ready, setReady] = useState(false);
  const playing = preference ?? !reducedMotion;
  const playingRef = useRef(false);
  const sceneRef = useRef(scene);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function setup() {
      if (!canvas) return;
      try {
        renderer.current = createTerrainRenderer(canvas, () => setReady(true));
        renderer.current?.setScene(sceneRef.current);
        renderer.current?.setPlaying(playingRef.current);
      } catch (error) {
        console.error('WebGL scene setup failed', error);
      }
    }

    function release() {
      renderer.current?.dispose();
      renderer.current = undefined;
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      release();
      setReady(false);
    }

    setup();
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', setup);
    return () => {
      release();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', setup);
    };
  }, []);

  useEffect(() => {
    playingRef.current = playing;
    renderer.current?.setPlaying(playing);
  }, [playing]);

  useEffect(() => {
    sceneRef.current = scene;
    renderer.current?.setScene(scene);
  }, [scene]);

  useEffect(() => {
    const apply = () =>
      renderer.current?.setDirection(
        getComputedStyle(canvasRef.current ?? document.documentElement)
          .direction === 'rtl',
        !reducedMotion,
      );
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
    });
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <>
      <div className="terrain-backdrop" data-scene={scene} aria-hidden="true">
        <canvas ref={canvasRef} className="terrain-canvas" data-ready={ready} />
      </div>
      {ready && (
        <button
          className="motion-control"
          type="button"
          onClick={() => setPreference(!playing)}
        >
          {t(playing ? 'توقف حرکت' : 'پخش حرکت')}
        </button>
      )}
    </>
  );
}
