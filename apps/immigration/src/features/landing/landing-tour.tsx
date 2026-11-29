'use client';

import { gsap } from 'gsap';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Terrain } from '../terrain/terrain';
import { sectionChangeEvent, sections } from './sections';
import { WheelGesture } from './wheel-gesture';
import { useLocale } from '../i18n/locale-provider';
import {
  localeWillChange,
  localeDidChange,
  localeTransitionEnd,
} from '../i18n/messages';

type NavigationSource = 'step' | 'link' | 'keyboard' | 'history' | 'reflow';
type Movement = {
  index: number;
  source: NavigationSource;
  tween?: gsap.core.Tween;
  frame?: number;
};
type TouchGesture = {
  x: number;
  y: number;
  lastY: number;
  field?: HTMLElement;
  mode?: 'vertical' | 'field' | 'spent';
};
const touchSlop = 5;
const swipeDistance = 24;

export function LandingTour({ children }: { children: ReactNode }) {
  const { locale, t } = useLocale();
  const pathname = usePathname();
  const tour = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const previous = sections[scene - 1];
  const next = sections[scene + 1];

  useEffect(() => {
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
    let movement: Movement | undefined;
    let reveal: gsap.core.Timeline | undefined;
    let scrollFrame = 0;
    let touch: TouchGesture | undefined;
    const wheel = new WheelGesture();
    let channel: 'pending' | 'page' | 'field' | 'horizontal' = 'pending';
    let gestureX = 0;
    let gestureY = 0;
    let deferredStep = 0;
    let scrollField: HTMLElement | undefined;
    let reflowing = false;
    let layoutFrame = 0;
    let readingPositions: { element: HTMLElement; ratio: number }[] = [];
    const headerHeight = () =>
      document.querySelector('.site-header')?.getBoundingClientRect().height ??
      0;
    const indexFor = (hash: string) =>
      chapters.findIndex(({ id }) => `#${id}` === hash);
    const maximumScroll = () =>
      Math.max(0, documentRoot.scrollHeight - window.innerHeight);
    const topFor = (chapter: HTMLElement) =>
      Math.min(
        maximumScroll(),
        Math.max(
          0,
          window.scrollY + chapter.getBoundingClientRect().top - headerHeight(),
        ),
      );

    function select(index: number) {
      const chapter = chapters[index];
      if (!chapter || active === index) return;

      const direction = active > index ? -1 : 1;
      active = index;
      root!.dataset.activeSection = chapter.id;
      setScene(index);
      window.dispatchEvent(new Event(sectionChangeEvent));
      reveal?.revert();
      if (reducedMotion.matches) return;

      const headings = chapter.querySelectorAll('h1, .section-heading h2');
      const lead = chapter.querySelectorAll(
        '.hero-copy > p, .section-heading > p',
      );
      const panels = chapter.querySelectorAll(
        '.hero-actions > a, .service-tile, .catalog-link, .opportunity-card, .pathway-card, .process-list > li, .story-card, .faq-item, .blog-card, .blog-more, .contact-form > :not(.form-status)',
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

    function updateFromScroll() {
      scrollFrame = 0;
      if (movement || reflowing) return;

      const readingLine = Math.max(
        headerHeight() + 9,
        window.innerHeight * 0.32,
      );
      const atBottom =
        window.scrollY > 0 && maximumScroll() - window.scrollY < 3;
      const index = atBottom
        ? chapters.length - 1
        : Math.max(
            0,
            chapters.findLastIndex(
              (chapter) => chapter.getBoundingClientRect().top <= readingLine,
            ),
          );
      select(index);
    }

    function scheduleScrollUpdate() {
      if (!scrollFrame)
        scrollFrame = window.requestAnimationFrame(updateFromScroll);
    }

    function stopMovement() {
      const previous = movement;
      movement = undefined;
      previous?.tween?.kill();
      if (previous?.frame) window.cancelAnimationFrame(previous.frame);
    }

    function goTo(index: number, source: NavigationSource, instant = false) {
      const chapter = chapters[index];
      if (!chapter) return;

      stopMovement();
      const next: Movement = { index, source };
      movement = next;
      documentRoot.dataset.tourScrolling = 'true';
      const top = topFor(chapter);
      select(index);
      const hash = `#${chapter.id}`;
      if (location.hash !== hash && source !== 'history') {
        if (source === 'link' || source === 'keyboard')
          history.pushState(null, '', hash);
        else history.replaceState(null, '', hash);
      }

      function finish() {
        if (movement !== next || !chapter) return;
        window.scrollTo({ top: topFor(chapter), behavior: 'instant' });
        next.frame = window.requestAnimationFrame(() => {
          if (movement !== next) return;
          window.scrollTo({ top: topFor(chapter), behavior: 'instant' });
          next.frame = window.requestAnimationFrame(() => {
            if (movement !== next) return;
            movement = undefined;
            delete documentRoot.dataset.tourScrolling;
            if (source === 'link' || source === 'keyboard')
              chapter.focus({ preventScroll: true });
          });
        });
      }

      if (
        instant ||
        reducedMotion.matches ||
        Math.abs(window.scrollY - top) < 2
      ) {
        finish();
        return;
      }

      const position = { y: window.scrollY };
      next.tween = gsap.to(position, {
        y: top,
        duration: Math.min(
          0.78,
          0.42 + (Math.abs(top - position.y) / window.innerHeight) * 0.13,
        ),
        ease: 'power3.out',
        onUpdate: () => {
          if (movement === next)
            window.scrollTo({ top: position.y, behavior: 'instant' });
        },
        onComplete: finish,
      });
    }

    function nestedField(target: EventTarget | null) {
      return target instanceof Element
        ? (target.closest<HTMLElement>(
            'textarea, .section-links, [data-tour-scroll]',
          ) ?? undefined)
        : undefined;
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
        field: nestedField(event.target),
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
      const index = location.hash ? indexFor(location.hash) : 0;
      if (index >= 0) goTo(index, 'history', true);
    }

    function applyMotionPreference() {
      if (reducedMotion.matches) {
        reveal?.revert();
        if (movement) goTo(movement.index, movement.source, true);
      }
    }

    function beforeLocale() {
      reflowing = true;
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
      if (active >= 0) goTo(active, 'reflow', true);
    }
    function afterLocale() {
      if (active >= 0) goTo(active, 'reflow', true);
      for (const { element, ratio } of readingPositions)
        element.scrollTop =
          ratio * Math.max(0, element.scrollHeight - element.clientHeight);
    }
    function finishLocale() {
      reflowing = false;
      if (active >= 0) goTo(active, 'reflow', true);
    }
    function onLayoutChange() {
      if (reflowing || active < 0 || layoutFrame) return;
      layoutFrame = requestAnimationFrame(() => {
        layoutFrame = 0;
        if (!reflowing && active >= 0) goTo(active, 'reflow', true);
      });
    }
    const layoutObserver = new ResizeObserver(onLayoutChange);
    chapters.forEach((chapter) => layoutObserver.observe(chapter));
    window.addEventListener(localeWillChange, beforeLocale);
    window.addEventListener(localeDidChange, afterLocale);
    window.addEventListener(localeTransitionEnd, finishLocale);

    const initial = window.requestAnimationFrame(() => {
      if (indexFor(location.hash) >= 0) followHistory();
      else updateFromScroll();
    });

    documentRoot.dataset.tourPaging = 'true';
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKey);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);
    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', onLayoutChange);
    window.addEventListener('pageshow', followHistory);
    window.addEventListener('popstate', followHistory);
    window.addEventListener('hashchange', followHistory);
    document.addEventListener('click', handleLink, true);
    reducedMotion.addEventListener('change', applyMotionPreference);

    return () => {
      window.cancelAnimationFrame(initial);
      window.cancelAnimationFrame(scrollFrame);
      stopMovement();
      reveal?.revert();
      delete documentRoot.dataset.tourPaging;
      delete documentRoot.dataset.tourScrolling;
      history.scrollRestoration = scrollRestoration;
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', endTouch);
      window.removeEventListener('touchcancel', endTouch);
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', onLayoutChange);
      window.removeEventListener(localeWillChange, beforeLocale);
      window.removeEventListener(localeDidChange, afterLocale);
      window.removeEventListener(localeTransitionEnd, finishLocale);
      layoutObserver.disconnect();
      cancelAnimationFrame(layoutFrame);
      window.removeEventListener('pageshow', followHistory);
      window.removeEventListener('popstate', followHistory);
      window.removeEventListener('hashchange', followHistory);
      document.removeEventListener('click', handleLink, true);
      reducedMotion.removeEventListener('change', applyMotionPreference);
    };
  }, [pathname]);

  return (
    <main ref={tour} id="main-content" className="landing-tour" tabIndex={-1}>
      <Terrain scene={sections[scene]?.visualScene ?? 0} />
      {children}
      <nav className="tour-controls" aria-label={t('کنترل بخش‌ها')}>
        <span
          className="tour-progress"
          aria-label={`${t('بخش')} ${(scene + 1).toLocaleString(locale)} ${t('از')} ${sections.length.toLocaleString(locale)}`}
        >
          {(scene + 1).toLocaleString(locale, { minimumIntegerDigits: 2 })}{' '}
          <span>
            /{' '}
            {sections.length.toLocaleString(locale, {
              minimumIntegerDigits: 2,
            })}
          </span>
        </span>
        {previous ? (
          <a
            href={`#${previous.id}`}
            aria-label={`${t('بخش قبلی')}: ${t(previous.label)}`}
          >
            ↑
          </a>
        ) : (
          <span aria-hidden="true">↑</span>
        )}
        {next ? (
          <a
            href={`#${next.id}`}
            aria-label={`${t('بخش بعدی')}: ${t(next.label)}`}
          >
            ↓
          </a>
        ) : (
          <span aria-hidden="true">↓</span>
        )}
      </nav>
    </main>
  );
}
