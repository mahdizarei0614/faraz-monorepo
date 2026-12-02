'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  ViewTransition,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { RouteMotion } from './route-motion';
import { createTerrainRenderer } from './renderer';

type Scene = { page: HTMLElement; scene: number | null };
const TerrainContext = createContext<
  (page: HTMLElement, scene: number | null) => boolean
>(() => false);

export function useTerrainScene() {
  return useContext(TerrainContext);
}

export function TerrainProvider({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef<Scene | null>(null);
  const motion = useRef<RouteMotion | null>(null);
  const synchronize = useRef<(() => void) | null>(null);
  const select = useCallback((page: HTMLElement, scene: number | null) => {
    motion.current ??= new RouteMotion();
    const changed = motion.current.select(page);
    target.current = { page, scene };
    synchronize.current?.();
    return changed;
  }, []);

  useEffect(() => {
    const surface = canvas.current;
    const backdrop = surface?.parentElement;
    if (!surface || !backdrop) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer: ReturnType<typeof createTerrainRenderer>;
    let unavailable = false;
    function sync() {
      const current = target.current;
      if (!current || !surface || !backdrop) return;
      backdrop.hidden = current.scene === null;
      if (current.scene === null) {
        release();
        delete backdrop.dataset.scene;
        return;
      }
      backdrop.dataset.scene = String(current.scene);
      if (!renderer && !unavailable) {
        try {
          renderer = createTerrainRenderer(
            surface,
            current.page,
            current.scene,
            () => {
              surface.dataset.ready = 'true';
            },
          );
        } catch (error) {
          console.error('WebGL scene setup failed', error);
        }
        unavailable = !renderer;
      }
      renderer?.setPlaying(!media.matches);
      renderer?.setPage(current.page, current.scene);
    }
    const direction = () =>
      renderer?.setDirection(
        document.documentElement.dir === 'rtl',
        !media.matches,
      );
    const observer = new MutationObserver(direction);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
    });
    function changeMotion() {
      if (media.matches) motion.current?.finish();
      sync();
      direction();
    }
    function release() {
      renderer?.dispose();
      renderer = undefined;
      if (surface) surface.dataset.ready = 'false';
    }
    function lost(event: Event) {
      event.preventDefault();
      release();
      unavailable = true;
    }
    function restore() {
      unavailable = false;
      sync();
    }
    motion.current ??= new RouteMotion();
    const detachMotion = motion.current.listen();
    synchronize.current = sync;
    sync();
    surface.addEventListener('webglcontextlost', lost);
    surface.addEventListener('webglcontextrestored', restore);
    media.addEventListener('change', changeMotion);
    return () => {
      synchronize.current = null;
      detachMotion();
      observer.disconnect();
      media.removeEventListener('change', changeMotion);
      surface.removeEventListener('webglcontextlost', lost);
      surface.removeEventListener('webglcontextrestored', restore);
      release();
    };
  }, []);
  return (
    <TerrainContext.Provider value={select}>
      <div className="terrain-backdrop" aria-hidden="true">
        <canvas ref={canvas} className="terrain-canvas" data-ready="false" />
      </div>
      {children}
    </TerrainContext.Provider>
  );
}

export function InnerPage({
  scene = null,
  children,
  ...props
}: ComponentPropsWithoutRef<'main'> & { scene?: number | null }) {
  const ref = useRef<HTMLElement>(null);
  const select = useTerrainScene();
  const pathname = usePathname();
  useLayoutEffect(() => {
    if (ref.current) select(ref.current, scene);
  }, [select, scene, pathname]);
  return (
    <ViewTransition
      key={pathname}
      default="none"
      enter="none"
      exit="route-surface"
    >
      <main {...props} ref={ref}>
        {children}
      </main>
    </ViewTransition>
  );
}
