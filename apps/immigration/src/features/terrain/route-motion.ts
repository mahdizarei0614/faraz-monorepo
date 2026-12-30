import { gsap } from 'gsap';
import { snapshotElement } from '../motion/element-snapshot';

const title =
  'h1, .section-heading h2, .knowledge-articles > h2, .reading-copy > section > h2, .service-catalog-group > h2';
const copy =
  '.hero-copy > p, .section-heading > p, .page-heading > p, .blog-page-header > p, .page-intro, .blog-empty, .status-page > p, .status-page > time, .services-introduction > p';
const panels = [
  '.homepage-return',
  '.pill-button',
  '.service-tile',
  '.services-stats',
  '.service-invitation',
  '.service-quotes figure',
  '.catalog-link',
  '.pathway-card',
  '.opportunity-card',
  '.segmented-control',
  '.search-field',
  '.blog-card',
  '.faq-item',
  '.reading-panel',
  '.guide-photo',
  '.guide-body > section',
  '.guide-links',
  '.hub-row',
  '.hub-filter',
  '.story-photo',
  '.story-content',
  '.contact-card',
  '.consultation-panel',
  '.blog-reading article > .blog-cover',
  '.blog-article-body > *',
].join(', ');
const selectors = [title, copy, panels].join(', ');

function visiblePieces(page: HTMLElement, arriving = false) {
  // Next can restore scroll after child layout effects. Include the destination
  // viewport as well as the current one when choosing the incoming elements.
  const anchor =
    arriving && location.hash
      ? document.getElementById(location.hash.slice(1))
      : null;
  const destinationTop =
    anchor && page.contains(anchor)
      ? anchor.getBoundingClientRect().top
      : -window.scrollY;
  const section = page.querySelector<HTMLElement>(
    ':scope > section:not([inert])',
  );
  const scope = page.matches('.landing-tour') && section ? section : page;
  const selected: HTMLElement[] = [];
  for (const element of scope.querySelectorAll<HTMLElement>(selectors)) {
    if (
      element.closest('[inert], [hidden]') ||
      selected.some((parent) => parent.contains(element))
    )
      continue;
    const rect = element.getBoundingClientRect();
    const clip = element
      .closest('.blog-carousel-window, [data-tour-scroll]')
      ?.getBoundingClientRect();
    const top = Math.max(rect.top, clip?.top ?? rect.top);
    const bottom = Math.min(rect.bottom, clip?.bottom ?? rect.bottom);
    const inViewport = bottom > 0 && top < innerHeight;
    const atDestination =
      arriving && bottom > destinationTop && top < destinationTop + innerHeight;
    if (
      rect.width &&
      rect.height &&
      rect.right > Math.max(0, clip?.left ?? 0) &&
      rect.left < Math.min(innerWidth, clip?.right ?? innerWidth) &&
      bottom > top &&
      (inViewport || atDestination)
    )
      selected.push(element);
  }
  return selected;
}

function category(element: HTMLElement) {
  if (element.matches(title)) return 'title';
  return element.matches(copy) ? 'copy' : 'panel';
}

// Browser history restores the App Router synchronously. Take the outgoing
// visual sample before Next swaps the DOM, then reveal both sides on commit.
function captureExit(pieces: HTMLElement[]) {
  const layer = document.createElement('div');
  layer.className = 'route-exit-layer';
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  layer.lang = document.documentElement.lang;
  for (const piece of pieces) {
    const rect = piece.getBoundingClientRect();
    const ghost = snapshotElement(piece, 'route-exit-piece');
    if (!ghost) continue;
    const shell = ghost.element;
    shell.style.insetInlineStart = rect.left + 'px';
    shell.style.insetBlockStart = rect.top + 'px';
    shell.style.inlineSize = rect.width + 'px';
    shell.style.blockSize = rect.height + 'px';
    layer.append(shell);
  }
  return layer;
}

export class RouteMotion {
  private page?: HTMLElement;
  private path?: string;
  private id = 0;
  private marked: HTMLElement[] = [];
  private outgoing?: HTMLElement;
  private tween?: gsap.core.Timeline;
  private pendingPath?: string;

  private mark(pieces: HTMLElement[]) {
    const id = ++this.id;
    pieces.forEach((element, index) => {
      element.style.viewTransitionName = `faraz-piece-${id}-${index}`;
      element.dataset.routePiece = category(element);
      this.marked.push(element);
    });
  }

  finish() {
    this.tween?.revert();
    this.tween = undefined;
    this.outgoing?.remove();
    this.outgoing = undefined;
    this.pendingPath = undefined;
    for (const piece of this.marked) {
      piece.style.removeProperty('view-transition-name');
      delete piece.dataset.routePiece;
    }
    this.marked = [];
  }

  private prepare(path: string, history: boolean) {
    if (!this.page || path === this.path) return;
    this.finish();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pieces = visiblePieces(this.page);
    this.pendingPath = path;
    if (
      history ||
      typeof document.startViewTransition !== 'function' ||
      !CSS.supports('view-transition-class', 'route-panel')
    ) {
      this.outgoing = captureExit(pieces);
    } else {
      this.mark(pieces);
    }
  }

  listen() {
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const link =
        event.target instanceof Element &&
        event.target.closest<HTMLAnchorElement>('a[href]');
      if (
        link &&
        !link.hasAttribute('download') &&
        (!link.target || link.target === '_self') &&
        link.origin === location.origin
      )
        this.prepare(link.pathname, false);
    };
    const traverse = () => this.prepare(location.pathname, true);
    document.addEventListener('click', click, true);
    window.addEventListener('popstate', traverse, true);
    return () => {
      document.removeEventListener('click', click, true);
      window.removeEventListener('popstate', traverse, true);
      this.finish();
    };
  }

  select(page: HTMLElement) {
    const path = location.pathname;
    const changed = this.path !== undefined && this.path !== path;
    this.page = page;
    this.path = path;
    if (!changed) return false;
    if (this.pendingPath !== path) this.finish();
    this.pendingPath = undefined;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    const pieces = visiblePieces(page, true);
    // Animate the real incoming links and controls so a second click works
    // even while the outgoing browser snapshots are still playing.
    const timeline = gsap.timeline({ onComplete: () => this.finish() });
    this.tween = timeline;
    const sign = document.documentElement.dir === 'rtl' ? -1 : 1;
    const direction = page.matches('.landing-tour') ? -1 : 1;
    if (this.outgoing) {
      document.body.append(this.outgoing);
      timeline.to(
        Array.from(this.outgoing.children),
        {
          opacity: 0,
          x: -14 * sign * direction,
          y: -12 * direction,
          filter: 'blur(3px)',
          duration: 0.32,
          stagger: { amount: 0.055 },
          ease: 'power2.in',
        },
        0,
      );
    }
    for (const [index, piece] of pieces.entries()) {
      const kind = category(piece);
      const delay =
        kind === 'title'
          ? 0.06
          : kind === 'copy'
            ? 0.1
            : 0.13 + Math.min(index, 9) * 0.012;
      timeline.from(
        piece,
        {
          opacity: 0,
          x: 16 * sign * direction,
          y: (kind === 'panel' ? 22 : 12) * direction,
          filter: 'blur(3px)',
          duration: 0.48,
          ease: 'power3.out',
        },
        delay,
      );
    }
    return true;
  }
}
