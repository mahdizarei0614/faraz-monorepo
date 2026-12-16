'use client';

import { gsap } from 'gsap';
import { usePathname, useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, ViewTransition, type ReactNode } from 'react';
import { useTerrainScene } from '../terrain/terrain';
import {
  sceneTransitionDuration,
  sectionChangeEvent,
  sections,
} from './sections';
import { WheelGesture } from './wheel-gesture';
import { localeWillChange, localeDidChange } from '../i18n/messages';

type NavigationSource = 'step' | 'link' | 'keyboard' | 'history';
type TouchGesture = {
  x: number;
  y: number;
  lastY: number;
  field?: HTMLElement;
  mode?: 'vertical' | 'field' | 'spent';
};
const touchSlop = 5;
const swipeDistance = 24;
const touchPageGutter = 20;

export function LandingTour({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const tour = useRef<HTMLElement>(null);
  const selectScene = useTerrainScene();

  useLayoutEffect(() => {
    if (pathname !== '/') return;
    const root = tour.current;
    if (!root) return;

    const chapters = Array.from(
      root.querySelectorAll<HTMLElement>(':scope > section'),
    );
    if (!chapters.length) return;

    const documentRoot = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pagePath = pathname;
    const scrollRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    let active = -1;
    let lastPageStep = -Infinity;
    let reveal: gsap.core.Timeline | undefined;
    let touch: TouchGesture | undefined;
    const wheel = new WheelGesture();
    let channel: 'pending' | 'page' | 'field' | 'horizontal' = 'pending';
    let gestureX = 0;
    let gestureY = 0;
    let deferredStep = 0;
    let scrollField: HTMLElement | undefined;
    let readingPositions: { element: HTMLElement; ratio: number }[] = [];
    const indexFor = (hash: string) =>
      chapters.findIndex(({ id }) => `#${id}` === hash);

    function select(index: number) {
      const chapter = chapters[index];
      if (!chapter || active === index) return;

      const direction = active > index ? -1 : 1;
      const previous = chapters[active];
      active = index;
      for (const section of chapters) {
        section.inert = section !== chapter;
        section.toggleAttribute('data-leaving', section === previous);
      }
      root!.dataset.activeSection = chapter.id;
      const returning = selectScene(root!, sections[index]!.visualScene);
      window.dispatchEvent(new Event(sectionChangeEvent));
      reveal?.revert();
      // The route transition reveals the whole restored chapter, already positioned.
      if (returning) window.scrollTo({ top: 0, behavior: 'instant' });
      if (returning || reducedMotion.matches) return;

      const headings = chapter.querySelectorAll('h1, .section-heading h2');
      const lead = chapter.querySelectorAll(
        '.hero-copy > p, .section-heading > p',
      );
      const panels = chapter.querySelectorAll(
        '.hero-actions > a, .service-tile, .catalog-link, .opportunity-card, .pathway-card, .process-list > li, .story-card, .blog-card, .blog-more, .contact-form > :not(.form-status)',
      );
      reveal = gsap.timeline({
        defaults: { ease: 'power3.out', overwrite: 'auto' },
      });
      if (headings.length)
        reveal.from(
          headings,
          {
            y: 32 * direction,
            autoAlpha: 0,
            clipPath: 'inset(0 0 95% 0)',
            duration: 0.86,
            clearProps: 'clipPath,transform,visibility,opacity',
          },
          0.12,
        );
      if (lead.length) {
        reveal.from(
          lead,
          {
            y: 15 * direction,
            autoAlpha: 0,
            stagger: 0.06,
            duration: 0.56,
            clearProps: 'transform,visibility,opacity',
          },
          0.36,
        );
      }
      if (panels.length)
        reveal.from(
          panels,
          {
            y: 30 * direction,
            scale: 0.98,
            autoAlpha: 0,
            stagger: panels.length > 12 ? { amount: 0.48 } : 0.073,
            duration: 0.64,
            clearProps: 'transform,visibility,opacity',
          },
          0.42,
        );
    }

    function goTo(index: number, source: NavigationSource) {
      const chapter = chapters[index];
      if (!chapter) return;
      const moveFocus =
        source === 'keyboard' ||
        source === 'link' ||
        (index !== active &&
          chapters[active]?.contains(document.activeElement));
      if (index !== active)
        lastPageStep = source === 'step' ? performance.now() : -Infinity;
      select(index);
      const hash = `#${chapter.id}`;
      if (location.hash !== hash && source !== 'history') {
        if (source === 'link' || source === 'keyboard')
          history.pushState(null, '', hash);
        else history.replaceState(null, '', hash);
      }
      if (moveFocus) chapter.focus({ preventScroll: true });
    }

    function nestedField(target: EventTarget | null, touchX?: number) {
      if (!(target instanceof Element)) return;
      const field = target.closest<HTMLElement>(
        'textarea, .section-links, [data-tour-scroll]',
      );
      if (field?.matches('.section-links, textarea')) return field;
      // A quick follow-up swipe should turn another page even when a new
      // scrollable list has just appeared underneath the pointer.
      if (performance.now() - lastPageStep < sceneTransitionDuration * 1000)
        return;
      // The viewport edges remain available for paging on small touchscreens
      // where a chapter's reading panel can fill almost the entire screen.
      if (
        touchX !== undefined &&
        Math.min(touchX, window.innerWidth - touchX) < touchPageGutter
      )
        return;
      if (
        field &&
        ['auto', 'scroll'].includes(getComputedStyle(field).overflowY)
      )
        return field;
      const chapter = chapters[active];
      if (chapter && target !== chapter && chapter.contains(target))
        return chapter;
    }
    function canRead(field: HTMLElement, delta: number) {
      return delta > 0
        ? field.scrollHeight - field.scrollTop - field.clientHeight > 2
        : field.scrollTop > 2;
    }
    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey || event.defaultPrevented) return;
      const scale =
        event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = event.deltaY * scale;
      // Track the full stream, including events over nested content. A gesture
      // cannot leak out of its scroller or acquire a second page after an edge.
      const result = wheel.feed({
        delta: delta || event.deltaX * scale,
        time: event.timeStamp,
        mode: event.deltaMode,
      });
      if (result.fresh) {
        channel = 'pending';
        gestureX = 0;
        gestureY = 0;
        deferredStep = 0;
        scrollField = nestedField(event.target);
      }
      if (result.step) deferredStep = result.step;
      if (channel === 'pending') {
        gestureX += event.deltaX * scale;
        gestureY += delta;
        if (
          Math.abs(gestureX) >= 8 &&
          Math.abs(gestureX) > Math.abs(gestureY) * 1.15
        )
          channel = 'horizontal';
        else if (
          Math.abs(gestureY) >= 8 &&
          Math.abs(gestureY) > Math.abs(gestureX) * 1.1
        )
          channel =
            scrollField &&
            (canRead(scrollField, delta) ||
              scrollField.matches('.section-links'))
              ? 'field'
              : 'page';
      }
      if (channel === 'horizontal') {
        deferredStep = 0;
        return;
      }
      event.preventDefault();
      if (channel === 'pending') return;
      if (channel === 'field') {
        if (scrollField) scrollField.scrollTop += delta;
        deferredStep = 0;
        return;
      }
      if (deferredStep) {
        const step = deferredStep;
        deferredStep = 0;
        goTo(active + step, 'step');
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (event.target instanceof Element &&
          event.target.closest('input, select, textarea, [contenteditable]'))
      )
        return;
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        goTo(event.key === 'Home' ? 0 : chapters.length - 1, 'keyboard');
        return;
      }
      const direction = ['ArrowDown', 'PageDown'].includes(event.key)
        ? 1
        : ['ArrowUp', 'PageUp'].includes(event.key)
          ? -1
          : 0;
      if (!direction) return;
      event.preventDefault();
      goTo(active + direction, 'keyboard');
    }

    function handleTouchStart(event: TouchEvent) {
      touch = undefined;
      const finger = event.touches[0];
      if (!finger || event.touches.length !== 1 || event.defaultPrevented)
        return;

      touch = {
        x: finger.clientX,
        y: finger.clientY,
        lastY: finger.clientY,
        field: nestedField(event.target, finger.clientX),
      };
    }
    function handleTouchMove(event: TouchEvent) {
      const finger = event.touches[0];
      if (!touch || !finger || event.touches.length !== 1) return;
      const vertical = Math.abs(finger.clientY - touch.y);
      const horizontal = Math.abs(finger.clientX - touch.x);
      if (!touch.mode) {
        if (Math.max(vertical, horizontal) < touchSlop) return;
        if (horizontal >= vertical) {
          touch = undefined;
          return;
        }
        const delta = touch.y - finger.clientY;
        touch.mode =
          touch.field &&
          (canRead(touch.field, delta) || touch.field.matches('.section-links'))
            ? 'field'
            : 'vertical';
      }
      if (event.cancelable) event.preventDefault();
      if (touch.mode === 'spent') return;
      const delta = touch.lastY - finger.clientY;
      touch.lastY = finger.clientY;
      if (touch.mode === 'field') {
        if (touch.field) touch.field.scrollTop += delta;
        return;
      }
      if (vertical < swipeDistance || delta === 0) return;
      touch.mode = 'spent';
      goTo(active + Math.sign(touch.y - finger.clientY), 'step');
    }

    function endTouch() {
      touch = undefined;
    }

    function handleLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const target = new URL(link.href);
      if (
        target.origin !== location.origin ||
        target.pathname !== location.pathname ||
        target.search !== location.search
      )
        return;
      const index = indexFor(target.hash);
      if (index === -1) return;
      event.preventDefault();
      goTo(index, 'link');
    }

    function followHistory() {
      if (location.pathname !== pagePath) return;
      // The App Router can retain a cached fragment and append the new
      // destination. Resolve the requested chapter before the first draw.
      const hash = location.hash.slice(location.hash.lastIndexOf('#'));
      if (hash === '#services') {
        router.replace('/services');
        return;
      }
      const index = hash ? indexFor(hash) : 0;
      if (index >= 0 && hash !== location.hash) {
        history.replaceState(null, '', hash);
      }
      if (index >= 0 || active < 0) goTo(Math.max(index, 0), 'history');
    }

    function applyMotionPreference() {
      if (reducedMotion.matches) {
        reveal?.revert();
      }
    }

    function beforeLocale() {
      touch = undefined;
      reveal?.revert();
      reveal = undefined;
      readingPositions = Array.from(
        root!.querySelectorAll<HTMLElement>('[data-tour-scroll]'),
      ).map((element) => ({
        element,
        ratio:
          element.scrollTop /
          Math.max(1, element.scrollHeight - element.clientHeight),
      }));
    }
    function afterLocale() {
      for (const { element, ratio } of readingPositions)
        element.scrollTop =
          ratio * Math.max(0, element.scrollHeight - element.clientHeight);
    }
    const footer = root.nextElementSibling;
    const contact = chapters.find((chapter) => chapter.id === 'contact');
    const syncFooter = () => {
      if (footer instanceof HTMLElement)
        contact?.style.setProperty(
          '--footer-space',
          `${footer.offsetHeight}px`,
        );
    };
    const layoutObserver = new ResizeObserver(syncFooter);
    if (footer) layoutObserver.observe(footer);
    syncFooter();
    window.addEventListener(localeWillChange, beforeLocale);
    window.addEventListener(localeDidChange, afterLocale);

    documentRoot.dataset.tourPaging = 'true';
    followHistory();

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKey);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);
    window.addEventListener('pageshow', followHistory);
    window.addEventListener('popstate', followHistory);
    window.addEventListener('hashchange', followHistory);
    document.addEventListener('click', handleLink, true);
    reducedMotion.addEventListener('change', applyMotionPreference);

    return () => {
      reveal?.revert();
      delete root.dataset.activeSection;
      for (const chapter of chapters) {
        chapter.inert = false;
        chapter.removeAttribute('data-leaving');
      }
      delete documentRoot.dataset.tourPaging;
      history.scrollRestoration = scrollRestoration;
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', endTouch);
      window.removeEventListener('touchcancel', endTouch);
      window.removeEventListener(localeWillChange, beforeLocale);
      window.removeEventListener(localeDidChange, afterLocale);
      layoutObserver.disconnect();
      contact?.style.removeProperty('--footer-space');
      window.removeEventListener('pageshow', followHistory);
      window.removeEventListener('popstate', followHistory);
      window.removeEventListener('hashchange', followHistory);
      document.removeEventListener('click', handleLink, true);
      reducedMotion.removeEventListener('change', applyMotionPreference);
    };
  }, [pathname, router, selectScene]);

  return (
    <ViewTransition default="none" enter="none" exit="route-surface">
      <main ref={tour} id="main-content" className="landing-tour" tabIndex={-1}>
        {children}
      </main>
    </ViewTransition>
  );
}
