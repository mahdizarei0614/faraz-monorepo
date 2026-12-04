'use client';
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { useLocale } from '../i18n/locale-provider';
import Link from 'next/link';
export function StoryPicker() {
  const { content: siteContent, t } = useLocale();
  const [selection, setSelection] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const root = content.current;
    const header = tabs.current;
    const footer = root?.querySelector<HTMLElement>(':scope > .pill-button');
    if (!root || !header || !footer) return;
    function measure() {
      if (!root || !header || !footer) return;
      const gap = parseFloat(getComputedStyle(root).rowGap) || 0;
      root.style.setProperty(
        '--about-header-overlap',
        `${header.offsetHeight + gap}px`,
      );
      root.style.setProperty(
        '--about-footer-overlap',
        `${footer.offsetHeight + gap}px`,
      );
      for (const body of root.querySelectorAll<HTMLElement>('.about-body')) {
        body.parentElement?.style.setProperty(
          '--about-scrollbar-inline-size',
          `${body.offsetWidth - body.clientWidth}px`,
        );
        body.parentElement?.style.setProperty(
          '--about-scroll-block-offset',
          `${-body.scrollTop}px`,
        );
      }
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(header);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const delta =
      event.key === 'ArrowRight'
        ? rtl
          ? -1
          : 1
        : event.key === 'ArrowLeft'
          ? rtl
            ? 1
            : -1
          : 0;
    if (!delta && !['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 2
          : (selection + delta + 3) % 3;
    setSelection(next);
    tabs.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus();
  }
  return (
    <div className="story-content" ref={content}>
      <div
        className="story-switch"
        ref={tabs}
        role="tablist"
        aria-label={t('درباره فراز')}
        onKeyDown={navigate}
        style={{ '--story-tab-index': selection } as CSSProperties}
      >
        <span className="story-tab-indicator" aria-hidden="true" />
        {siteContent.about.tabs.map((tab, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={selection === index}
            tabIndex={selection === index ? 0 : -1}
            onClick={() => setSelection(index)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div className="about-panels">
        <div className="about-viewport">
          {siteContent.about.tabs.map((tab, index) => (
            <div
              className="about-panel"
              key={index}
              id={`${id}-panel-${index}`}
              role="tabpanel"
              aria-labelledby={`${id}-tab-${index}`}
              aria-hidden={selection !== index}
              inert={selection !== index}
              style={
                { '--story-panel-offset': index - selection } as CSSProperties
              }
            >
              <div
                className="about-body"
                data-tour-scroll
                tabIndex={selection === index ? 0 : -1}
                onScroll={(event) =>
                  event.currentTarget.parentElement?.style.setProperty(
                    '--about-scroll-block-offset',
                    `${-event.currentTarget.scrollTop}px`,
                  )
                }
              >
                <h3>{tab.title}</h3>
                {tab.paragraphs.filter(Boolean).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {['soft', 'medium', 'strong'].map((level) => (
                <div
                  className={`about-blur-layer about-blur-${level}`}
                  aria-hidden="true"
                  inert
                  key={level}
                >
                  <div className="about-copy">
                    <h3>{tab.title}</h3>
                    {tab.paragraphs.filter(Boolean).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <Link
        href={siteContent.links.about}
        className="pill-button pill-secondary"
      >
        {t('فراز را بیشتر بشناسید')} <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
