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
  'button',
  '.pill-button',
  '.homepage-return',
  '.section-links a',
  '.brand > span:last-child',
  '.story-switch [role=tab]',
  '.story-photo',
  'main img',
  'main figcaption',
  '.contact-form label',
  '.contact-form > fieldset > label',
  '.catalog-link > span',
  '.card-cta',
  '.tile-index',
  '.footer-brand',
  '.footer-links a',
  '.region-art',
  '.segmented-control label',
].join(',');
const layoutSelector = [
  '[data-webgl-anchor]',
  '.brand',
  '.brand-symbol',
  '.section-nav',
  '.section-links > li',
  '.language-switch',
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

type VisualStyle = { opacity: string; filter: string };
type Ghost = {
  source: HTMLElement;
  element: HTMLDivElement;
  inlineSize: number;
  blockSize: number;
};

function snapshot(source: HTMLElement): Ghost | undefined {
  const rect = source.getBoundingClientRect();
  let opacity = 1;
  for (
    let parent: HTMLElement | null = source;
    parent;
    parent = parent.parentElement
  )
    opacity *= Number(getComputedStyle(parent).opacity);
  if (opacity < 0.01) return;
  const clone = source.cloneNode(true) as HTMLElement;
  const originals = [source, ...source.querySelectorAll<HTMLElement>('*')];
  const duplicates = [clone, ...clone.querySelectorAll<HTMLElement>('*')];
  // Freeze the outgoing language's typography, direction and image crop before
  // the document language changes. These inert copies are purely visual.
  originals.forEach((element, index) => {
    const copy = duplicates[index];
    if (!copy) return;
    const computed = getComputedStyle(element);
    for (const property of computed)
      copy.style.setProperty(property, computed.getPropertyValue(property));
    copy.removeAttribute('id');
    copy.removeAttribute('name');
    copy.removeAttribute('form');
    copy.removeAttribute('autofocus');
    copy.removeAttribute('data-webgl-anchor');
    copy.style.animation = 'none';
    copy.style.transition = 'none';
    copy.style.pointerEvents = 'none';
  });
  const inlineSize = source.offsetWidth || rect.width;
  const blockSize = source.offsetHeight || rect.height;
  Object.assign(clone.style, {
    position: 'relative',
    inset: 'auto',
    margin: '0',
    inlineSize: '100%',
    blockSize: '100%',
    minInlineSize: '0',
    maxInlineSize: 'none',
    minBlockSize: '0',
    maxBlockSize: 'none',
    boxSizing: 'border-box',
    transform: 'none',
    opacity: '1',
  });
  const element = document.createElement('div');
  element.className = 'locale-ghost';
  element.style.inlineSize = `${inlineSize}px`;
  element.style.blockSize = `${blockSize}px`;
  element.style.opacity = String(opacity);
  element.append(clone);
  return { source, element, inlineSize, blockSize };
}

export class LocaleTransition {
  private motion?: gsap.core.Timeline;
  private flip?: gsap.core.Timeline;
  private original = new Map<HTMLElement, VisualStyle>();
  private ghosts: Ghost[] = [];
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
  }
  private positionGhosts = () => {
    // Read each real box once, before any overlay writes, even when a rapid
    // reversal leaves multiple outgoing snapshots attached to the same source.
    const bounds = new Map<HTMLElement, DOMRect>();
    for (const { source } of this.ghosts)
      if (
        source.isConnected &&
        !source.closest('[inert]') &&
        !bounds.has(source)
      )
        bounds.set(source, source.getBoundingClientRect());
    for (const ghost of this.ghosts) {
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
        ...oldCopy,
      ]),
    ).filter(layoutVisible);
    const captureOptions = { simple: false, kill: false };
    const capturedScroll = { x: window.scrollX, y: window.scrollY };
    const before = Flip.getState(elements, captureOptions);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const outgoing = reduced
      ? []
      : oldCopy.map(snapshot).filter((ghost): ghost is Ghost => !!ghost);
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
    for (const ghost of outgoing) this.layer.append(ghost.element);
    const newCopy = copies();
    this.remember(newCopy);
    gsap.set(newCopy, { opacity: 0, filter: 'blur(7px)' });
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
    // All three tracks start together: layout, outgoing copy and incoming copy.
    // Ghosts follow the real Flip boxes, also during a new scroll or navigation.
    this.motion = gsap
      .timeline({
        onUpdate: this.positionGhosts,
        onComplete: done,
      })
      .add(this.flip, 0)
      .to(
        this.ghosts.map(({ element }) => element),
        {
          opacity: 0,
          filter: 'blur(9px)',
          duration: 0.65,
          ease: 'power2.inOut',
          onComplete: () => this.removeGhosts(),
        },
        0,
      )
      .to(
        newCopy,
        {
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'power2.out',
          stagger: { amount: 0.06, from: 'start' },
        },
        0,
      );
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
