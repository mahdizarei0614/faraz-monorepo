import {
  snapshotElement,
  type ElementSnapshot,
} from '../motion/element-snapshot';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { localeTransitionDuration, localeTransitionEase } from './messages';

gsap.registerPlugin(Flip);

// Animate text-sized boxes as well as their containers: a full-width heading
// alone cannot describe the movement of its text when inline-start changes.
const copySelector = [
  'h1 > span',
  'h1:not(:has(> span))',
  'h2',
  'h3',
  'h4',
  'p',
  'button:not(.site-header *, .service-tile)',
  '.pill-button',
  '.homepage-return',
  '.section-links a',
  '.section-nav-caption',
  '.toolbar-glass > :is(.brand, .language-switch)',
  '.story-switch [role=tab]',
  '.story-photo',
  'main img',
  'main figcaption',
  '.contact-form label',
  '.contact-form > fieldset > label',
  '.catalog-link > span',
  '.card-cta',
  '.service-tile-title',
  '.service-summary',
  '.footer-brand',
  '.footer-links a',
  '.region-art',
  '.segmented-control label',
].join(',');
const layoutSelector = [
  '[data-webgl-anchor]',
  '.footer-brand .brand-symbol',
  '.hero-copy',
  '.hero-actions',
  '.section-heading',
  '.service-tile',
  '.catalog-link',
  '.pathway-card',
  '.story-content',
  '.story-tab-indicator',
  '.story-switch [role=tab]',
  '.faq-item',
  '.blog-slide',
  '.contact-card',
  '.contact-form',
  '.form-pair',
  '.footer-bar > *',
  '.page-heading',
  '.reading-panel',
  '.segmented-control',
].join(',');

function visible(element: HTMLElement) {
  if (
    element.closest(
      '[inert], [aria-hidden="true"], .visually-hidden, .locale-ghost-layer',
    )
  )
    return false;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.top < innerHeight &&
    rect.right > 0 &&
    rect.left < innerWidth &&
    style.visibility !== 'hidden' &&
    style.display !== 'none'
  );
}
function layoutVisible(element: HTMLElement) {
  if (!element.hasAttribute('data-webgl-anchor')) return visible(element);
  if (element.closest('[inert], .locale-ghost-layer')) return false;
  // These empty, accessibility-hidden boxes position GPU geometry. Include
  // offscreen anchors too: their scene may still be morphing into/out of view.
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}
function copies() {
  const elements = Array.from(
    document.querySelectorAll<HTMLElement>(copySelector),
  ).filter(visible);
  // A label/button may contain its own text spans. Fade it only once.
  return elements.filter(
    (element) =>
      !elements.some(
        (parent) => parent !== element && parent.contains(element),
      ),
  );
}

type LocaleSnapshot = ElementSnapshot & {
  stationary: boolean;
  glass: HTMLElement | null;
};

function captureCopy(source: HTMLElement): LocaleSnapshot | undefined {
  const snapshot = snapshotElement(source, 'locale-ghost');
  if (!snapshot) return;
  const stationary = !!source.closest('.site-header');
  const glass = source.closest<HTMLElement>('.toolbar-glass');
  if (glass) {
    snapshot.element.inert = true;
    snapshot.element.setAttribute('aria-hidden', 'true');
  } else if (stationary) {
    // A reversal can catch the control mid-pop. Match its painted bounds
    // before shrinking the copy around that same center.
    const box = source.getBoundingClientRect();
    gsap.set(snapshot.element, {
      x: box.x + (box.width - snapshot.inlineSize) / 2,
      y: box.y + (box.height - snapshot.blockSize) / 2,
      scaleX: box.width / snapshot.inlineSize,
      scaleY: box.height / snapshot.blockSize,
      transformOrigin: '50% 50%',
    });
  }
  return { ...snapshot, stationary, glass };
}

function revealToolbar(
  copy: HTMLElement[],
  widths: { surface: HTMLElement; before: number }[],
) {
  const timeline = gsap.timeline();
  for (const { surface, before } of widths) {
    const after = surface.getBoundingClientRect().width;
    const delta = after - before;
    if (!before || !after || Math.abs(delta) < 0.5) continue;
    // Keep the recoil visible on the compact trigger and subtle on a wide bar.
    const recoil =
      Math.sign(delta) * gsap.utils.clamp(2, 7, Math.abs(delta) * 0.14);
    timeline
      .fromTo(
        surface,
        { inlineSize: before + 'px' },
        {
          inlineSize: after + recoil + 'px',
          duration: 0.43,
          ease: 'power2.inOut',
        },
        0,
      )
      .to(
        surface,
        { inlineSize: after + 'px', duration: 0.29, ease: 'sine.inOut' },
        0.43,
      );
  }

  function reveal(targets: HTMLElement[], scale: number, spread: number) {
    if (!targets.length) return;
    const stagger = { amount: spread, from: 'center' as const };
    timeline
      .fromTo(
        targets,
        { opacity: 0, filter: 'blur(3px)' },
        {
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.44,
          ease: 'sine.inOut',
          stagger,
        },
        0,
      )
      .fromTo(
        targets,
        { scaleX: scale, scaleY: scale - 0.035, y: 3 },
        {
          scaleX: 1,
          scaleY: 1,
          y: 0,
          duration: 0.72,
          ease: 'back.out(1.9)',
          stagger,
        },
        0,
      );
  }
  const glassContents = copy.filter((element) =>
    element.closest('.toolbar-glass'),
  );
  if (glassContents.length) {
    timeline.fromTo(
      glassContents,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.44,
        ease: 'sine.inOut',
      },
      0,
    );
  }
  reveal(
    copy.filter((element) => element.matches('.section-nav-caption')),
    0.9,
    0,
  );
  reveal(
    copy.filter((element) => element.matches('.section-links a')),
    0.95,
    0.1,
  );
  return timeline;
}

type VisualStyle = { opacity: string; filter: string };
export class LocaleTransition {
  private motion?: gsap.core.Timeline;
  private flip?: gsap.core.Timeline;
  private original = new Map<HTMLElement, VisualStyle>();
  private ghosts: LocaleSnapshot[] = [];
  private toolbar?: gsap.core.Timeline;
  private layer?: HTMLDivElement;
  private generation = 0;

  private remember(elements: HTMLElement[]) {
    for (const element of elements) {
      if (!this.original.has(element))
        this.original.set(element, {
          opacity: element.style.opacity,
          filter: element.style.filter,
        });
    }
  }
  private restore() {
    for (const [element, style] of this.original) {
      element.style.opacity = style.opacity;
      element.style.filter = style.filter;
    }
    this.original.clear();
    this.toolbar?.revert();
    this.toolbar = undefined;
  }
  private positionGhosts = () => {
    // Read each real box once, before any overlay writes, even when a rapid
    // reversal leaves multiple outgoing snapshots attached to the same source.
    const bounds = new Map<HTMLElement, DOMRect>();
    for (const { source, stationary } of this.ghosts)
      if (
        !stationary &&
        source.isConnected &&
        !source.closest('[inert]') &&
        !bounds.has(source)
      )
        bounds.set(source, source.getBoundingClientRect());
    for (const ghost of this.ghosts) {
      if (ghost.stationary) continue;
      const rect = bounds.get(ghost.source);
      if (!rect) {
        ghost.element.remove();
        continue;
      }
      gsap.set(ghost.element, {
        x: rect.x,
        y: rect.y,
        scaleX: rect.width / ghost.inlineSize,
        scaleY: rect.height / ghost.blockSize,
      });
    }
  };
  private removeGhosts() {
    for (const ghost of this.ghosts) if (ghost.glass) ghost.element.remove();
    this.layer?.remove();
    this.layer = undefined;
    this.ghosts = [];
  }

  run(commit: () => void, finish: () => void) {
    const token = ++this.generation;
    // Capture the actual on-screen state, including a partially completed
    // transition. Completing an old Flip here would cause a visible jump.
    this.motion?.pause();
    this.ghosts = this.ghosts.filter((ghost) => {
      if (Number(ghost.element.style.opacity) >= 0.01) return true;
      ghost.element.remove();
      return false;
    });
    const oldCopy = copies();
    const elements = Array.from(
      new Set([
        ...document.querySelectorAll<HTMLElement>(layoutSelector),
        ...oldCopy.filter((element) => !element.closest('.site-header')),
      ]),
    ).filter(layoutVisible);
    const captureOptions = { simple: false, kill: false };
    const capturedScroll = { x: window.scrollX, y: window.scrollY };
    const before = Flip.getState(elements, captureOptions);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const surfaces = document.querySelectorAll<HTMLElement>(
      '.site-bar :is(.toolbar-glass, .section-links, .section-nav-trigger)',
    );
    const widths = Array.from(surfaces, (surface) => ({
      surface,
      before: surface.getBoundingClientRect().width,
    }));
    const outgoing = reduced
      ? []
      : oldCopy
          .map(captureCopy)
          .filter((ghost): ghost is LocaleSnapshot => !!ghost);
    this.motion?.kill();
    this.flip?.revert();
    this.restore();
    document.documentElement.dataset.localeChanging = 'true';
    commit();
    // Flip records document-space matrices. Re-anchoring the current chapter
    // after translated text reflows changes document scroll; compensate that
    // shift so every element starts at its captured viewport position.
    const scrollShift = {
      x: window.scrollX - capturedScroll.x,
      y: window.scrollY - capturedScroll.y,
    };
    for (const state of before.elementStates) {
      state.matrix.e += scrollShift.x;
      state.matrix.f += scrollShift.y;
    }

    const done = () => {
      if (token !== this.generation) return;
      this.restore();
      this.removeGhosts();
      this.flip = undefined;
      this.motion = undefined;
      delete document.documentElement.dataset.localeChanging;
      finish();
    };
    if (reduced) {
      done();
      return;
    }
    if (!this.layer) {
      this.layer = document.createElement('div');
      this.layer.className = 'locale-ghost-layer';
      this.layer.setAttribute('aria-hidden', 'true');
      this.layer.inert = true;
      document.body.append(this.layer);
    }
    this.ghosts.push(...outgoing);
    for (const ghost of outgoing)
      (ghost.glass ?? this.layer).append(ghost.element);
    const newCopy = copies();
    const toolbarCopy = newCopy.filter((element) =>
      element.closest('.site-header'),
    );
    const pageCopy = newCopy.filter(
      (element) => !element.closest('.site-header'),
    );
    this.remember(pageCopy);
    gsap.set(pageCopy, { opacity: 0, filter: 'blur(7px)' });
    this.flip = Flip.from(before, {
      paused: true,
      duration: localeTransitionDuration,
      ease: localeTransitionEase,
      nested: true,
      prune: true,
      scale: true,
      absolute: false,
    });
    this.positionGhosts();
    // Page copy follows its Flip box. Toolbar copy crossfades at fixed positions.
    this.motion = gsap
      .timeline({
        onUpdate: this.positionGhosts,
        onComplete: done,
      })
      .add(this.flip, 0)
      .to(
        this.ghosts
          .filter((ghost) => !ghost.stationary)
          .map(({ element }) => element),
        {
          opacity: 0,
          filter: 'blur(9px)',
          duration: 0.65,
          ease: 'power2.inOut',
        },
        0,
      )
      .to(
        pageCopy,
        {
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'power2.out',
          stagger: { amount: 0.06, from: 'start' },
        },
        0,
      );
    const glassGhosts = this.ghosts
      .filter((ghost) => ghost.glass)
      .map(({ element }) => element);
    if (glassGhosts.length)
      this.motion.to(
        glassGhosts,
        {
          opacity: 0,
          duration: 0.34,
          ease: 'sine.inOut',
        },
        0,
      );
    const toolbarGhosts = this.ghosts
      .filter((ghost) => ghost.stationary && !ghost.glass)
      .map(({ element }) => element);
    if (toolbarGhosts.length) {
      this.motion.to(
        toolbarGhosts,
        {
          opacity: 0,
          scaleX: 0.93,
          scaleY: 0.9,
          filter: 'blur(2.5px)',
          duration: 0.34,
          ease: 'sine.inOut',
        },
        0,
      );
    }
    this.toolbar = revealToolbar(toolbarCopy, widths);
    this.motion.add(this.toolbar, 0);
    this.flip.play();
  }

  dispose() {
    ++this.generation;
    this.motion?.kill();
    this.flip?.revert();
    this.restore();
    this.removeGhosts();
    delete document.documentElement.dataset.localeChanging;
  }
}
