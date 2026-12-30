'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { consultationHref } from '@faraz/contracts';
import { useLocale } from '../i18n/locale-provider';
import { dateFor, digitsFor } from '../i18n/messages';
import { InnerPage } from '../terrain/terrain';
import { sectionScenes } from '../landing/sections';
import { servicesHref } from '../landing/homepage-navigation';
import { ServiceConsultation } from '../site/service-consultation';
import { HomepageReturnLink } from '../../components/homepage-return-link';
import type { GuidePair } from '@faraz/guides';
import {
  roadmapSteps,
  type Guide,
  type GuideItem,
  type RelatedOpening,
} from './guide-types';
import './guide.css';

function GuidePhoto({
  image,
  alt,
  hero = false,
}: {
  image: string;
  alt: string;
  hero?: boolean;
}) {
  return (
    <Image
      unoptimized
      loading={hero ? 'eager' : 'lazy'}
      width={1440}
      height={840}
      alt={alt}
      className="guide-photo"
      src={image.startsWith('/') ? image : '/guides/' + image}
    />
  );
}
function Sources({ items }: { items: string[][] }) {
  const { locale } = useLocale();
  return (
    <ul className="guide-sources">
      {items.map(([title, url], i) => (
        <li key={i}>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <bdi>{digitsFor(title ?? '', locale)}</bdi> ↗
          </a>
        </li>
      ))}
    </ul>
  );
}
function Notice({
  notice,
  auto,
}: {
  notice: NonNullable<Guide['notice']>;
  auto: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { t, locale } = useLocale();
  const title = t('اطلاعیه مهم برای متقاضیان ایرانی');
  useEffect(() => {
    if (auto) dialog.current?.showModal();
  }, [auto]);
  return (
    <>
      <button
        className="guide-alert"
        type="button"
        onClick={() => dialog.current?.showModal()}
      >
        {title} ↗
      </button>
      <dialog
        className="guide-modal"
        aria-labelledby="notice-title"
        ref={dialog}
      >
        <h2 id="notice-title">{title}</h2>
        {notice.body.map((line) => (
          <p key={line}>{digitsFor(line, locale)}</p>
        ))}
        <Sources items={notice.sources} />
        <button
          className="pill-button pill-primary"
          type="button"
          onClick={() => dialog.current?.close()}
        >
          {t('متوجه شدم')}
        </button>
      </dialog>
    </>
  );
}
function ProgressMaze() {
  const ref = useRef<SVGPathElement>(null);
  const marker = useRef<SVGCircleElement>(null);
  useEffect(() => {
    const path = ref.current;
    const dot = marker.current;
    const layout = path?.closest('.guide-layout');
    if (!path || !dot || !layout) return;
    const length = path.getTotalLength();
    const progress = () => {
      const r = layout.getBoundingClientRect();
      const n = Math.max(
        0,
        Math.min(
          1,
          (innerHeight * 0.4 - r.top) /
            Math.max(1, r.height - innerHeight * 0.55),
        ),
      );
      path.style.strokeDashoffset = String(1 - n);
      const point = path.getPointAtLength(n * length);
      dot.setAttribute(
        'transform',
        'translate(' + point.x + ' ' + point.y + ')',
      );
    };
    progress();
    const observer = new ResizeObserver(progress);
    observer.observe(layout);
    window.addEventListener('scroll', progress, { passive: true });
    window.addEventListener('resize', progress);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', progress);
      window.removeEventListener('resize', progress);
    };
  }, []);
  return (
    <svg
      className="guide-maze"
      viewBox="0 0 200 174"
      fill="none"
      aria-hidden="true"
    >
      <path
        stroke="#7396b5"
        strokeWidth="3"
        d="M90 6H10V166H90M110 166H190V6H110M30 6V46H50V26H90M150 26H170V66H130V46H150M10 86H50V66H30M70 46H110V26H130M90 46V86H70M10 106H30V146M30 126H70V106H110V66M110 86H150M170 86H190M170 86V126H130V146H170M150 126V106H130M50 166V146H90V126H110V146H90M150 146V166"
      />
      <path
        ref={ref}
        pathLength={1}
        strokeDasharray="1"
        stroke="var(--gold)"
        strokeDashoffset="1"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="3"
        d="M100 6V36H60V96H100V56H120V76H160V96H120V156H100V166"
      />
      <circle
        ref={marker}
        transform="translate(100 6)"
        r="5.5"
        fill="#ffe4aa"
        style={{ filter: 'drop-shadow(0 0 5px #f7b343)' }}
      />
    </svg>
  );
}
function dataCell(cell: string) {
  return cell.replace(
    /^([A-Z]{2})\n/,
    (_, code: string) =>
      Array.from(code)
        .map((v) => String.fromCodePoint(127397 + v.charCodeAt(0)))
        .join('') + '\n',
  );
}
export function GuidePage({
  data,
  base,
  slug,
  openings,
  children,
}: {
  data: GuidePair;
  base: string;
  slug: string;
  openings: RelatedOpening[];
  children?: ReactNode;
}) {
  const { locale, t, content: c } = useLocale();
  const fa = locale === 'fa';
  const display = (text: string) => digitsFor(text, locale);
  const guide = data[locale];
  const from = useSearchParams().get('from');
  const [course, setCourse] = useState(0);
  const [active, setActive] = useState(0);
  const content = useRef<HTMLDivElement>(null);
  const isService = base === 'services',
    isCountry = base === 'countries',
    isField = base === 'disciplines',
    isAbout = base === 'about',
    isRoadmap = base === 'roadmap',
    isLanguage = isService && slug === 'language';
  const hasMaze = isService && slug === 'roadmap';
  const chapterList = useRef<HTMLDivElement>(null);
  const booking = useRef<HTMLDialogElement>(null);
  const [subject, setSubject] = useState('');
  function book(label: string) {
    setSubject(label);
    booking.current?.showModal();
  }
  const selected = c.courses[course];
  const service = isService
    ? c.services.find((x) => x.slug === slug)
    : undefined;
  const stage = roadmapSteps.findIndex((id) => id === slug);
  const scene =
    sectionScenes[isRoadmap ? 'faq' : (base as keyof typeof sectionScenes)];
  const parent = isService ? servicesHref(from) : '/' + base;
  const group = (
    {
      services: t('خدمات'),
      disciplines: t('رشته‌های تحت پوشش'),
      countries: t('کشورهای تحت پوشش'),
      pathways: t('مسیرهای تحت پوشش'),
      roadmap: c.roadmap.title,
      about: c.about.title,
    } as Record<string, string>
  )[base];
  const context: Record<string, string> = isService
    ? { service: slug }
    : isField
      ? { discipline: slug }
      : isCountry
        ? { country: slug }
        : base === 'pathways'
          ? { pathway: slug }
          : { subject: guide.title };
  const consult = consultationHref(context);
  const positions = isCountry
    ? '/opportunities?country=' + slug
    : isField
      ? '/opportunities?degree=' + encodeURIComponent(data.fa.title)
      : base === 'pathways'
        ? slug === 'portugal-laboratory'
          ? '/opportunities?country=portugal'
          : '/opportunities?kind=' + slug
        : '/opportunities';
  const name = (n: number) => c.courses[n]?.title;
  const body = guide.sections;
  const long = body.length > 4 && !isLanguage;
  useEffect(() => {
    const root = content.current;
    if (!root || !long) return;
    const elements = Array.from(
      root.querySelectorAll<HTMLElement>('section[data-index]'),
    );
    const last = elements.at(-1);
    if (!last) return;
    const update = () => {
      // A short final section may never reach the usual reading line.
      if (
        last.getBoundingClientRect().bottom <= innerHeight + 1 ||
        Math.ceil(scrollY + innerHeight) >=
          document.documentElement.scrollHeight
      ) {
        setActive(Number(last.dataset.index));
        return;
      }
      let current = 0;
      for (const el of elements) {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.33) break;
        current = Number(el.dataset.index);
      }
      setActive(current);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [locale, long, slug]);
  // Keep the current chapter visible without scrolling the article or its maze.
  useEffect(() => {
    const list = chapterList.current;
    const link = list?.querySelector('[aria-current]');
    if (!list || !link) return;
    const frame = list.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    if (box.left < frame.left || box.right > frame.right)
      list.scrollBy({
        left: box.left - frame.left + (box.width - frame.width) / 2,
      });
    if (box.top < frame.top || box.bottom > frame.bottom)
      list.scrollBy({
        top: box.top - frame.top + (box.height - frame.height) / 2,
      });
  }, [active, locale, slug]);
  const cta = (href: string, label: string, key: string | number) =>
    isService && href.startsWith('/consultation') ? (
      <button
        type="button"
        className="guide-cta"
        key={key}
        aria-haspopup="dialog"
        onClick={() =>
          book(new URLSearchParams(href.split('?')[1]).get('subject') || label)
        }
      >
        {label}
        <span aria-hidden="true">↗</span>
      </button>
    ) : (
      <Link key={key} className="guide-cta" prefetch={false} href={href}>
        {label}
        <span aria-hidden="true">↗</span>
      </Link>
    );
  function item(
    x: GuideItem,
    i: number,
    heading: string,
    courseIndex?: number,
  ) {
    if (typeof x === 'string') {
      x = display(x);
      if (
        courseIndex !== undefined &&
        (x.startsWith('در حال حاضر ظرفیت') ||
          x.startsWith('This course is currently full')) &&
        selected?.capacity
      )
        return null;
      const dash = x.indexOf(' — ');
      if (dash > 0 && dash < 74)
        return (
          <div className="guide-line" key={i}>
            <strong>{x.slice(0, dash)}</strong>
            <p>{x.slice(dash + 3)}</p>
          </div>
        );
      if (/^[•ـ]/.test(x))
        return (
          <p className="guide-bullet" key={i}>
            {x.slice(1).trim()}
          </p>
        );
      if (fa && /^[a-z]/i.test(x) && !/[آ-ی]/.test(x))
        return (
          <p key={i} className="guide-kicker" lang="en">
            <bdi>{x}</bdi>
          </p>
        );
      return <p key={i}>{x}</p>;
    }
    if ('q' in x)
      return (
        <details className="guide-question" key={i}>
          <summary>{display(x.q)}</summary>
          <p>{display(x.a)}</p>
        </details>
      );
    if ('image' in x)
      return <GuidePhoto key={i} image={x.image} alt={heading} />;
    if ('sub' in x) return <h3 key={i}>{display(x.sub)}</h3>;
    if ('table' in x) {
      const rows = x.table.map((row) => row.map(display));
      if (x.layout === 'registration')
        return (
          <div className="guide-choices" key={i}>
            {rows.flat().map((cell, j) => {
              const [number, title, text, action] = cell.split('\n');
              return (
                <a href={j ? '#part-4' : '#part-2'} key={j}>
                  <GuidePhoto image={x.images![j]!} alt={title ?? ''} />
                  <h3>
                    {number} · {title}
                  </h3>
                  <p>{text}</p>
                  <strong>{action} ↓</strong>
                </a>
              );
            })}
          </div>
        );
      if (x.layout === 'exams')
        return (
          <div className="guide-grid" key={i}>
            {rows.flat().map((cell, j) => (
              <figure key={j}>
                <GuidePhoto image={x.images![j]!} alt={cell} />
                <figcaption>{cell}</figcaption>
              </figure>
            ))}
          </div>
        );
      if (x.layout === 'topics')
        return (
          <div className="guide-grid guide-topics" key={i}>
            {rows.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        );
      if (x.layout === 'wait')
        return (
          <div className="guide-choices" key={i}>
            {rows[0]?.map((label, j) => (
              <div className="guide-wait" key={label}>
                <h3>{label}</h3>
                <strong>
                  {display(j ? c.consultations.vip : c.consultations.regular)}
                </strong>
                {rows.slice(2).map((row) => (
                  <p key={row[j]}>{row[j]}</p>
                ))}
                <button type="button" onClick={() => book(label)}>
                  {t('انتخاب این نوبت')} ↗
                </button>
              </div>
            ))}
          </div>
        );
      const flags = rows.some((row) => row.some((s) => /^[A-Z]{2}\n/.test(s)));
      if (flags)
        return (
          <div className="guide-flags" key={i}>
            {rows
              .flat()
              .filter(Boolean)
              .map((cell, k) => (
                <div key={k}>{dataCell(cell)}</div>
              ))}
          </div>
        );
      return (
        <div className="guide-table" key={i}>
          <table>
            <tbody>
              {rows.map((row, k) => (
                <tr key={k}>
                  {row.map((v, n) => (
                    <td key={n}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    let href =
      x.href === 'opportunities'
        ? positions
        : x.href === 'services'
          ? '/services'
          : x.href === 'consultation'
            ? consult
            : x.href;
    if (courseIndex !== undefined && x.href === 'consultation')
      href = consultationHref({
        ...context,
        subject:
          (selected?.capacity ? '' : t('فهرست انتظار') + ' · ') +
          x.label +
          (x.label.includes(name(courseIndex) ?? '')
            ? ''
            : ' · ' + name(courseIndex)),
      });
    else if (
      x.href === 'consultation' &&
      (x.label.includes('VIP') || x.label.includes('ویژه'))
    )
      href = consultationHref({ ...context, subject: x.label });
    return cta(href, display(x.label), i);
  }
  function sectionBody(s: Guide['sections'][number]) {
    const render = (x: GuideItem, i: number) => item(x, i, s.title, s.course);
    if (s.columns?.length === 4) {
      const [a, b, c, d] = s.columns;
      return (
        <>
          {s.items.slice(0, a).map(render)}
          <div className="guide-grid guide-topics">
            {[
              [a, b],
              [b, c],
              [c, d],
            ].map(([first, last]) => (
              <div key={first}>{s.items.slice(first, last).map(render)}</div>
            ))}
          </div>
          {s.items.slice(d).map(render)}
        </>
      );
    }
    const groups = s.items.flatMap((x, i) =>
      typeof x !== 'string' && 'sub' in x && x.panel
        ? [{ i, title: x.sub }]
        : [],
    );
    if (!groups.length) return s.items.map(render);
    return (
      <>
        {s.items.slice(0, groups[0]!.i).map(render)}
        {groups.map(({ i, title }, n) => (
          <details className="guide-question" key={title}>
            <summary>{display(title)}</summary>
            {s.items.slice(i + 1, groups[n + 1]?.i).map(render)}
          </details>
        ))}
      </>
    );
  }
  const actions = isRoadmap
    ? roadmapSteps.map((step, n) => (
        <Link
          key={step}
          aria-current={stage === n ? 'step' : undefined}
          href={'/roadmap/' + step}
        >
          <b>{(n + 1).toLocaleString(locale, { minimumIntegerDigits: 2 })}</b>
          {c.roadmap.spheres[n]?.title}
        </Link>
      ))
    : null;
  return (
    <InnerPage id="main-content" className="site-page guide-page" scene={scene}>
      <div className="guide-links">
        <HomepageReturnLink />
        {!isAbout && (
          <>
            <span>/</span>
            <Link href={parent}>{group}</Link>
            {isField && (
              <>
                <span>/</span>
                <span aria-current="page">{display(guide.title)}</span>
              </>
            )}
          </>
        )}
      </div>
      <article className={isService ? 'guide guide-service' : 'guide'}>
        <header className={'guide-hero' + (guide.image ? ' with-image' : '')}>
          <div>
            <p className="guide-kicker">
              <bdi>{display(guide.eyebrow)}</bdi>
              {service?.caption.trim() && (
                <>
                  {' '}
                  · <bdi>{display(service.caption)}</bdi>
                </>
              )}
            </p>
            <h1>{display(guide.title)}</h1>
            {guide.lead && <p className="guide-lead">{display(guide.lead)}</p>}
            {guide.milestones && (
              <div className="guide-years">
                {guide.milestones.map((text, i) => (
                  <span key={i}>{display(text)}</span>
                ))}
              </div>
            )}
            {isService && !isLanguage ? (
              <button
                type="button"
                aria-haspopup="dialog"
                className="pill-button pill-primary"
                onClick={() => book(guide.action)}
              >
                {display(guide.action)} ↗
              </button>
            ) : (
              <Link
                href={isAbout ? '/services' : isLanguage ? '#courses' : consult}
                className="pill-button pill-primary"
              >
                {display(guide.action)} ↗
              </Link>
            )}
          </div>
          {guide.image && (
            <GuidePhoto
              hero
              image={isAbout ? c.images.journey : guide.image}
              alt={guide.alt || guide.title}
            />
          )}
        </header>
        {guide.notice && (
          <Notice notice={guide.notice} auto={slug === 'united-states'} />
        )}
        {actions && (
          <nav className="guide-steps" aria-label={c.roadmap.title}>
            {actions}
          </nav>
        )}
        <div className={'guide-layout' + (long ? ' has-index' : '')}>
          <div className="guide-body" ref={content}>
            {service?.fullDescription.trim() && (
              <p className="guide-addition">
                {display(service.fullDescription)}
              </p>
            )}
            {body.map((s, index) => {
              if (s.course !== undefined && s.course !== course) return null;
              const isClosing = index === body.length - 1 && !isLanguage;
              const accordion =
                isService &&
                slug === 'portugal-laboratory' &&
                index >= 2 &&
                index <= 10;
              const panel = (
                <>
                  {s.course !== undefined && (
                    <p className="course-status">
                      {selected?.capacity
                        ? t('ثبت‌نام باز است')
                        : t('تکمیل ظرفیت · فهرست انتظار')}
                    </p>
                  )}
                  {sectionBody(s)}
                  {isLanguage && index === 1 && (
                    <div className="guide-courses" id="courses">
                      {c.courses.map((v, i) => (
                        <button
                          type="button"
                          key={v.slug}
                          aria-pressed={course === i}
                          onClick={() => setCourse(i)}
                        >
                          {name(i)}
                        </button>
                      ))}
                    </div>
                  )}
                  {isField && index === 1 && (
                    <div className="guide-ties">
                      {c.services
                        .filter(
                          (v) =>
                            !v.slug.startsWith('portugal') &&
                            (![
                              'registration',
                              'qualification-preparation',
                            ].includes(v.slug) ||
                              /معادل|رجیستر/.test(
                                JSON.stringify(data.fa.sections[1]),
                              )),
                        )
                        .map((v) => (
                          <Link key={v.slug} href={'/services/' + v.slug}>
                            {v.title} ↗
                          </Link>
                        ))}
                    </div>
                  )}
                  {isField &&
                    s.items.some(
                      (v) =>
                        typeof v === 'object' &&
                        'href' in v &&
                        v.href === 'opportunities',
                    ) &&
                    (openings.length ? (
                      openings.map((e) => (
                        <p key={e.id}>
                          <Link
                            href={consultationHref({
                              opportunityId: e.id,
                              discipline: slug,
                            })}
                          >
                            {[
                              display(e.title[locale]),
                              display(e.organization[locale]),
                              c.countries.find(
                                (country) => country.slug === e.country,
                              )?.title,
                              display(e.type[locale]),
                              e.deadline ? dateFor(e.deadline, locale) : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}{' '}
                            ↗
                          </Link>
                        </p>
                      ))
                    ) : (
                      <p>
                        {t(
                          'در حال حاضر فرصتی برای این رشته ثبت نشده است. برای مشاهده سایر فرصت‌ها به بخش موقعیت‌ها مراجعه کنید.',
                        )}
                      </p>
                    ))}
                  {((isCountry && index === 4) ||
                    (base === 'pathways' && index === body.length - 2) ||
                    (!isCountry && base !== 'pathways' && isClosing)) &&
                    guide.sources.length > 0 && (
                      <details className="guide-question">
                        <summary>{t('مشاهده منابع رسمی')}</summary>
                        <Sources items={guide.sources} />
                      </details>
                    )}
                  {isAbout && index === body.length - 2 && children}
                </>
              );
              return (
                <section
                  key={index}
                  data-index={index}
                  data-timeline={s.timeline}
                  id={'part-' + index}
                  className={isClosing ? 'guide-close' : undefined}
                >
                  {accordion ? (
                    <details className="guide-question">
                      <summary>{display(s.title)}</summary>
                      {panel}
                    </details>
                  ) : (
                    <>
                      <h2>{display(s.title)}</h2>
                      {panel}
                    </>
                  )}
                </section>
              );
            })}
          </div>
          {long && (
            <aside className="guide-index">
              <nav aria-label={t('در این صفحه')}>
                {hasMaze && <ProgressMaze />}
                <div className="guide-index-links" ref={chapterList}>
                  <strong>{t('در این صفحه')}</strong>
                  {body.map((s, i) => (
                    <a
                      key={i}
                      href={'#part-' + i}
                      aria-current={active === i ? 'location' : undefined}
                    >
                      {display(s.title)}
                    </a>
                  ))}
                </div>
              </nav>
            </aside>
          )}
        </div>
        {isRoadmap && (
          <nav className="guide-adjacent">
            {[stage - 1, stage + 1].map(
              (n) =>
                roadmapSteps[n] && (
                  <Link key={n} href={'/roadmap/' + roadmapSteps[n]}>
                    {n < stage ? t('مرحله قبل') : t('مرحله بعد')} ·{' '}
                    {c.roadmap.spheres[n]?.title}
                  </Link>
                ),
            )}
          </nav>
        )}
      </article>
      {isService && (
        <ServiceConsultation
          dialog={booking}
          title={subject || c.contact.consultation}
          subject={subject}
          service={slug}
        />
      )}
      <div className="page-return-row">
        <HomepageReturnLink />
        {service ? (
          <Link
            className="pill-button pill-primary"
            href={{ pathname: '/contact', query: { service: slug } }}
          >
            {service.contactLabel.trim() || t('ارتباط با ما')} ↗
          </Link>
        ) : (
          !isAbout && (
            <Link className="pill-button pill-secondary" href={parent}>
              {group} ↗
            </Link>
          )
        )}
      </div>
    </InnerPage>
  );
}
