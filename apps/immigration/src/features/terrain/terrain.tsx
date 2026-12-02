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
import { gsap } from 'gsap';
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
  const historyDestination = useRef<string | null>(null);
  const entrance = useRef<gsap.core.Tween | null>(null);
  const synchronize = useRef<(() => void) | null>(null);
  const select = useCallback((page: HTMLElement, scene: number | null) => {
    const changed = target.current !== null && target.current.page !== page;
    target.current = { page, scene };
    synchronize.current?.();
    if (changed) {
      entrance.current?.revert();
      entrance.current = null;
      // History traversal restores synchronously in the App Router. Give it
      // the same directional entrance when React has no native snapshots.
      const needsEntrance =
        historyDestination.current === location.pathname ||
        typeof document.startViewTransition !== 'function';
      historyDestination.current = null;
      if (
        needsEntrance &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const home = page.matches('.landing-tour');
        const inlineDirection = document.documentElement.dir === 'rtl' ? -1 : 1;
        entrance.current = gsap.from(page, {
          x: (home ? -14 : 22) * inlineDirection,
          scale: home ? 0.975 : 1.032,
          opacity: 0,
          transformOrigin: '50% 40vh',
          duration: 0.61,
          ease: 'power3.out',
          clearProps: 'opacity,transform,transformOrigin',
        });
      }
    }
    return changed;
  }, []);

  useEffect(() => {
    const surface = canvas.current;
    const backdrop = surface?.parentElement;
    if (!surface || !backdrop) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer: ReturnType<typeof createTerrainRenderer>;
    let unavailable = false;
    function trackTraversal() {
      const current = target.current;
      if (
        current &&
        current.page.matches('.landing-tour') !== (location.pathname === '/')
      ) {
        historyDestination.current = location.pathname;
      } else {
        historyDestination.current = null;
      }
    }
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
      if (media.matches) entrance.current?.progress(1);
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
    window.addEventListener('popstate', trackTraversal, true);
    synchronize.current = sync;
    sync();
    surface.addEventListener('webglcontextlost', lost);
    surface.addEventListener('webglcontextrestored', restore);
    media.addEventListener('change', changeMotion);
    return () => {
      synchronize.current = null;
      entrance.current?.revert();
      window.removeEventListener('popstate', trackTraversal, true);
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
  useLayoutEffect(() => {
    if (ref.current) select(ref.current, scene);
  }, [select, scene]);
  return (
    <ViewTransition name="faraz-detail" default="none" enter="auto" exit="auto">
      <main {...props} ref={ref}>
        {children}
      </main>
    </ViewTransition>
  );
}
