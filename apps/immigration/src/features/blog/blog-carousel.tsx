'use client';

import type { BlogPostSummary } from '@faraz/contracts';
import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  cloneElement,
  type ReactElement,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import { BlogCard } from './blog-card';
import { useLocale } from '../i18n/locale-provider';

const pageSize = 3;
const narrowQuery = '(max-width: 640px)';
const wrap = (index: number, size: number) => ((index % size) + size) % size;
const narrow = () => window.matchMedia(narrowQuery).matches;

function watchWidth(listener: () => void) {
  const query = window.matchMedia(narrowQuery);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

export function BlogCarousel({ posts }: { posts: BlogPostSummary[] }) {
  return (
    <ContentCarousel
      cards={posts.map((post, offset) => (
        <BlogCard key={post.id} post={post} offset={offset} />
      ))}
      label="مقاله‌ها"
    />
  );
}

export function ContentCarousel({
  cards,
  label,
}: {
  cards: ReactElement<{ tabIndex?: number }>[];
  label: string;
}) {
  const { locale, t } = useLocale();
  const inlineSign = () =>
    track.current && getComputedStyle(track.current).direction === 'rtl'
      ? -1
      : 1;
  const onscreen = useSyncExternalStore(watchWidth, narrow, () => false)
    ? 1
    : pageSize;
  const [view, setView] = useState({ start: 0, from: 0 });
  const track = useRef<HTMLDivElement>(null);
  const pointer = useRef<{
    id: number;
    x: number;
    y: number;
    dragging: boolean;
  } | null>(null);
  const dragged = useRef(false);
  const wheelAt = useRef(-Infinity);
  const pageCount = Math.ceil(cards.length / pageSize);
  const page = cards.length
    ? Math.floor(wrap(view.start, cards.length) / pageSize)
    : 0;
  const first = Math.min(view.start, view.from) - 1;
  const last = Math.max(view.start, view.from) + onscreen;
  const transform = (start: number) =>
    `translateX(calc((var(--blog-lead) + var(--blog-step) * ${first - start}) * var(--inline-direction)))`;

  useLayoutEffect(() => {
    if (
      !track.current ||
      view.from === view.start ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const shift = (start: number) =>
      `translateX(calc((var(--blog-lead) + var(--blog-step) * ${first - start}) * var(--inline-direction)))`;
    const animation = track.current.animate(
      [{ transform: shift(view.from) }, { transform: shift(view.start) }],
      { duration: 540, easing: 'cubic-bezier(.22,.75,.23,1)' },
    );
    return () => animation.cancel();
  }, [first, view]);

  useLayoutEffect(() => {
    const element = track.current;
    const viewport = element?.parentElement;
    if (!element || !viewport) return;

    let frame = 0;

    const updateMasks = () => {
      const bounds = viewport.getBoundingClientRect();
      const fade =
        (bounds.width *
          parseFloat(
            getComputedStyle(viewport).getPropertyValue('--blog-fade'),
          )) /
        100;
      const masks = Array.from(
        element.querySelectorAll<HTMLElement>('.blog-card'),
        (card) => {
          const start = bounds.left - card.getBoundingClientRect().left;
          return {
            card,
            mask: `linear-gradient(
              90deg,
              transparent ${start}px,
              #000 ${start + fade}px,
              #000 ${start + bounds.width - fade}px,
              transparent ${start + bounds.width}px
            )`,
          };
        },
      );

      // Mask each card so its own backdrop blur can sample the page behind it.
      for (const { card, mask } of masks) {
        card.style.setProperty('mask-image', mask);
        card.style.setProperty('-webkit-mask-image', mask);
      }

      frame =
        document.documentElement.dataset.localeChanging === 'true' ||
        element
          .getAnimations()
          .some((animation) => animation.playState === 'running')
          ? requestAnimationFrame(updateMasks)
          : 0;
    };

    const resize = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(updateMasks);
    });
    resize.observe(viewport);
    updateMasks();

    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [first, onscreen, cards.length, view, locale]);

  const move = (distance: number) =>
    setView((current) => ({
      from: wrap(current.start, cards.length),
      start: wrap(current.start, cards.length) + distance,
    }));

  function goToPage(index: number) {
    setView((current) => {
      const from = wrap(current.start, cards.length);
      const start = index * pageSize;
      const direct = start - from;
      const short =
        Math.abs(direct) > cards.length / 2
          ? direct - Math.sign(direct) * cards.length
          : direct;
      return { from, start: from + short };
    });
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
    };
  }

  function dragSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId || start.dragging) return;
    const x = Math.abs(event.clientX - start.x);
    const y = Math.abs(event.clientY - start.y);
    if (Math.max(x, y) < 12) return;
    if (x <= y) {
      pointer.current = null;
      return;
    }
    dragged.current = true;
    start.dragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    pointer.current = null;
    const travel = start.x - event.clientX;
    if (start.dragging && Math.abs(travel) >= 34)
      move(Math.sign(travel) * onscreen * inlineSign());
  }

  if (cards.length <= pageSize) {
    return cards.length ? (
      <div className="blog-grid">{cards}</div>
    ) : (
      <p className="blog-empty">
        {t('مقاله‌های تازه پس از انتشار اینجا نمایش داده می‌شوند.')}
      </p>
    );
  }

  return (
    <div
      className="blog-carousel"
      role="group"
      aria-label={t(label)}
      data-start={wrap(view.start, cards.length)}
    >
      <div
        className="blog-carousel-window"
        role="group"
        aria-label={t('برای مرور، بکشید یا از کلیدهای جهت استفاده کنید')}
        tabIndex={0}
        onPointerDown={startSwipe}
        onPointerMove={dragSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          pointer.current = null;
        }}
        onClickCapture={(event) => {
          if (dragged.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
          }
          dragged.current = false;
        }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          move(
            (event.key === 'ArrowRight' ? pageSize : -pageSize) * inlineSign(),
          );
          event.currentTarget.focus({ preventScroll: true });
        }}
        onWheel={(event) => {
          const pause = event.timeStamp - wheelAt.current;
          if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || event.ctrlKey)
            return;
          wheelAt.current = event.timeStamp;
          if (pause >= 200 && Math.abs(event.deltaX) > 16)
            move(Math.sign(event.deltaX) * onscreen * inlineSign());
        }}
      >
        <div
          ref={track}
          className="blog-track"
          style={{ '--blog-transform': transform(view.start) } as CSSProperties}
        >
          {Array.from({ length: last - first + 1 }, (_, offset) => {
            const position = first + offset;
            const index = wrap(position, cards.length);
            const card = cards[index];
            if (!card) return null;
            const active =
              position >= view.start && position < view.start + onscreen;
            // The track clips overflow. A slide crossing the viewport during a
            // swipe can still receive a pointer click outside the final tab order.
            const visible =
              position >= view.start - 1 && position <= view.start + onscreen;
            return (
              <div key={position} className="blog-slide" aria-hidden={!visible}>
                {cloneElement(card, { tabIndex: active ? 0 : -1 })}
              </div>
            );
          })}
        </div>
      </div>
      <button
        className="blog-arrow blog-arrow-prev"
        type="button"
        onClick={() => move(-pageSize)}
        aria-label={t('سه مورد قبلی')}
      >
        <span aria-hidden="true" />
      </button>
      <button
        className="blog-arrow blog-arrow-next"
        type="button"
        onClick={() => move(pageSize)}
        aria-label={t('سه مورد بعدی')}
      >
        <span aria-hidden="true" />
      </button>
      <div
        className="blog-pagination"
        role="group"
        aria-label={t('صفحه‌های بانک دانش')}
      >
        {Array.from({ length: pageCount }, (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => goToPage(index)}
            aria-label={`${t('صفحه')} ${(index + 1).toLocaleString(locale)}`}
            aria-current={index === page ? 'true' : undefined}
          />
        ))}
      </div>
      <span className="visually-hidden" role="status">
        {t('نمایش از مورد')}{' '}
        {(wrap(view.start, cards.length) + 1).toLocaleString(locale)} {t('از')}{' '}
        {cards.length.toLocaleString(locale)}
      </span>
    </div>
  );
}
