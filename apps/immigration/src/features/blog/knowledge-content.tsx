'use client';
import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  localizedPost,
  type BlogPost,
  type BlogPostSummary,
  type FeedQuery,
  type KnowledgeFeed,
} from '@faraz/contracts';
import { useLocale } from '../i18n/locale-provider';
import { dateFor } from '../i18n/messages';
import { HomepageReturnLink } from '../../components/homepage-return-link';
import { RegionCards } from '../site/knowledge';
import { InnerPage } from '../terrain/terrain';
import { BlogCover } from './blog-card';
import { BlogArticleBlock } from './blog-article';
import './blog.css';
import './hub.css';

type Query = Omit<FeedQuery, 'locale'>;
function hubPath({ region, country, q, topic, page }: Query) {
  const path = region
    ? '/blog/regions/' + region + (country ? '/' + country : '')
    : '/blog';
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (topic) params.set('topic', topic);
  if (page > 1) params.set('page', String(page));
  return path + (params.size ? '?' + params : '');
}
function ArticleRow({
  source,
  back,
  featured = false,
}: {
  source: BlogPostSummary;
  back: string;
  featured?: boolean;
}) {
  const { locale, content: c } = useLocale();
  const post = localizedPost(source, locale);
  const details = locale === 'fa' ? post.editorial : post.english;
  const places = c.countries
    .filter((p) => post.editorial?.countries.includes(p.slug))
    .map((p) => p.title);
  return (
    <Link
      href={'/blog/' + post.slug + '?returnTo=' + encodeURIComponent(back)}
      className={'hub-row' + (featured ? ' hub-lead' : '')}
      prefetch={false}
    >
      <BlogCover image={post.cover} />
      <div>
        <p className="hub-meta">
          {[...places, post.category, details?.kind]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <h3>{post.title}</h3>
        {featured && <p>{post.description}</p>}
        {post.publishedAt && (
          <time dateTime={post.publishedAt}>
            {dateFor(post.publishedAt, locale)}
          </time>
        )}
      </div>
    </Link>
  );
}
export function KnowledgeContent({
  feeds,
  query,
}: {
  feeds: Record<'fa' | 'en', KnowledgeFeed | null>;
  query: Query;
}) {
  const { locale, content: c, t } = useLocale();
  const fa = locale === 'fa';
  const { region, country, page, q, topic } = query;
  const data = feeds[locale];
  const group = c.regions.find((r) => r.id === region);
  const places = c.countries.filter(
    (p) => p.region === region && p.slug !== 'saudi-arabia',
  );
  const place =
    places.find((p) => p.slug === country)?.title ?? group?.title ?? '';
  const [pending, start] = useTransition();
  const router = useRouter();
  const [search, setSearch] = useState(q);
  const back = hubPath(query);
  const navigate = (patch: Partial<Query>) =>
    start(() =>
      router.push(hubPath({ ...query, page: 1, q: search.trim(), ...patch }), {
        scroll: false,
      }),
    );
  const clear = () => {
    setSearch('');
    navigate({ country: '', q: '', topic: '' });
  };
  const title = (fa ? [t('بانک دانش'), place] : [place, t('بانک دانش')])
    .filter(Boolean)
    .join(' ');
  return (
    <InnerPage scene={5} id="main-content" className="blog-page knowledge-hub">
      <div className="page-return-row">
        <HomepageReturnLink />
        {group && (
          <Link className="blog-back" href="/blog">
            {t('بازگشت به بانک دانش')}
          </Link>
        )}
      </div>
      <header className="hub-masthead">
        <h1>{title}</h1>
        <p>{t('اخبار، تحلیل‌ها و اطلاعات تخصصی')}</p>
      </header>
      {!group && <RegionCards />}
      <section className="hub-paper" aria-busy={pending}>
        <form
          className="hub-filters"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({});
          }}
        >
          {group && (
            <label>
              {t('کشور موردنظر')}
              <select
                value={country}
                onChange={(e) => navigate({ country: e.target.value })}
              >
                <option value="">{t('همه کشورها')}</option>
                {places.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {t('جست‌وجو در مطالب')}
            <input
              type="search"
              maxLength={120}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label>
            {t('موضوع مقاله')}
            <select
              value={topic}
              onChange={(e) => navigate({ topic: e.target.value })}
            >
              <option value="">{t('همه موضوعات')}</option>
              {topic && !data?.topics.some((t) => t.id === topic) && (
                <option value={topic}>{topic}</option>
              )}
              {data?.topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">{t('جست‌وجو')}</button>
        </form>
        {(q || topic || country) && (
          <button className="hub-clear" type="button" onClick={clear}>
            {t('پاک کردن فیلترها')} ×
          </button>
        )}
        {!data ? (
          <p role="alert">{t('دریافت مطالب موقتاً امکان‌پذیر نیست.')}</p>
        ) : (
          <>
            {data.featured && (
              <>
                <h2>{t('مطلب ویژه')}</h2>
                <ArticleRow source={data.featured} featured back={back} />
              </>
            )}
            {data.items.length > 0 ? (
              <>
                <h2>{t('آخرین مطالب')}</h2>
                {data.items.map((p) => (
                  <ArticleRow source={p} back={back} key={p.id} />
                ))}
                {data.more && (
                  <button
                    type="button"
                    disabled={pending}
                    className="hub-more"
                    onClick={() => navigate({ page: page + 1, q })}
                  >
                    {t('مشاهده مطالب بیشتر')}
                  </button>
                )}
              </>
            ) : (
              !data.featured && (
                <div className="hub-empty" role="status">
                  <p>{t('مطلبی مطابق انتخاب شما یافت نشد.')}</p>
                </div>
              )
            )}
          </>
        )}
      </section>
    </InnerPage>
  );
}
export function ArticleContent({
  post: source,
  related,
}: {
  post: BlogPost;
  related: BlogPostSummary[];
}) {
  const { locale, content: c, t } = useLocale();
  const fa = locale === 'fa';
  const post = localizedPost(source, locale);
  const e = post.editorial,
    details = fa ? e : post.english;
  const countries = c.countries.filter((p) => e?.countries.includes(p.slug));
  const back = useSearchParams().get('returnTo') ?? '';
  const parts = back.split('?')[0]?.split('/') ?? [];
  const group = c.regions.find(
    (r) => r.id === (parts[3] || countries[0]?.region || post.region),
  );
  const path = group ? '/blog/regions/' + group.id : '/blog';
  const destination = e?.caseStudy
    ? '/about'
    : /^\/blog(?:\/regions\/[a-z-]+(?:\/[a-z-]+)?)?(?:\?.*)?$/.test(back)
      ? back
      : path;
  const others = related.filter((p) => fa || p.english?.title).slice(0, 3);
  return (
    <InnerPage
      scene={5}
      id="main-content"
      className="blog-page knowledge-hub hub-reader"
    >
      <div className="page-return-row">
        <HomepageReturnLink />
        <Link className="blog-back" href={destination}>
          {e?.caseStudy ? t('درباره ما') : t('بازگشت به فهرست مطالب')}
        </Link>
      </div>
      <article className="hub-paper">
        <nav className="hub-crumbs">
          <Link href="/blog">{t('بانک دانش')}</Link>
          {group && <Link href={path}>{group.title}</Link>}
          {countries.map((p) => (
            <Link
              key={p.slug}
              href={'/blog/regions/' + p.region + '/' + p.slug}
            >
              {p.title}
            </Link>
          ))}
          {post.category && (
            <Link href={path + '?topic=' + encodeURIComponent(source.category)}>
              {post.category}
            </Link>
          )}
        </nav>
        {!fa && !post.english?.title ? (
          <p>{t('این مطلب فقط به فارسی در دسترس است.')}</p>
        ) : (
          <>
            <p className="hub-meta">
              {[details?.kind, details?.author].filter(Boolean).join(' · ')}
            </p>
            <h1>{post.title}</h1>
            <div className="hub-dates">
              {[
                [t('انتشار'), post.publishedAt],
                [t('آخرین به‌روزرسانی'), post.updatedAt],
                [t('رویداد'), e?.eventDate],
                [t('بازبینی'), post.reviewedAt],
              ].map(
                ([label, time]) =>
                  time && (
                    <time dateTime={time} key={label}>
                      {label} · {dateFor(time, locale)}
                    </time>
                  ),
              )}
            </div>
            <BlogCover image={post.cover} />
            <div className="blog-article-body">
              <h2>{t('خلاصه مطلب')}</h2>
              <p>{post.description}</p>
              {post.blocks.map((block, i) => (
                <BlogArticleBlock block={block} key={i} />
              ))}
              {details?.analysis && (
                <aside>
                  <h2>{t('اهمیت این موضوع برای مخاطبان فراز')}</h2>
                  <p className="blog-prose">{details.analysis}</p>
                </aside>
              )}
              {!!e?.sources.length && (
                <>
                  <h2>{t('منابع و مستندات')}</h2>
                  <ol>
                    {e.sources.map((s, i) => (
                      <li key={i}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {s.title} ↗
                        </a>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
            {!!others.length && (
              <>
                <h2>{t('مطالب مرتبط')}</h2>
                {others.map((p) => (
                  <ArticleRow key={p.id} source={p} back={destination} />
                ))}
              </>
            )}
          </>
        )}
      </article>
    </InnerPage>
  );
}
export function AboutCases({ cases }: { cases: BlogPostSummary[] }) {
  const { locale, content: c, t } = useLocale();
  const fa = locale === 'fa';
  const records = cases.filter(
    (p) => p.editorial?.caseStudy?.approved && (fa || p.english?.title),
  );
  return records.length ? (
    <section>
      <h2>{t('نمونه پرونده‌های منتخب')}</h2>
      {records.map((item) => {
        const p = localizedPost(item, locale),
          study = p.editorial!.caseStudy!;
        return (
          <details key={p.id}>
            <summary>{p.title}</summary>
            <p>
              {c.countries
                .filter((country) =>
                  p.editorial?.countries.includes(country.slug),
                )
                .map((country) => country.title)
                .join(' · ')}
            </p>
            {fa ? (
              <dl>
                {[study.discipline, study.goal, study.steps, study.outcome].map(
                  (v, i) => (
                    <div key={i}>
                      <dt>
                        {t(
                          ['رشته', 'هدف', 'مراحل انجام کار', 'نتیجه مستند'][i]!,
                        )}
                      </dt>
                      <dd>{v}</dd>
                    </div>
                  ),
                )}
              </dl>
            ) : (
              <p>{p.description}</p>
            )}
            <Link href={'/blog/' + p.slug}>{t('مطالعه پرونده')} ↗</Link>
          </details>
        );
      })}
    </section>
  ) : null;
}
