'use client';
import { InnerPage } from '../terrain/terrain';
import {
  localizedPost,
  type BlogPost,
  type BlogPostSummary,
} from '@faraz/contracts';
import Link from 'next/link';
import { useLocale } from '../i18n/locale-provider';
import { dateFor } from '../i18n/messages';
import { SitePage } from '../site/site-parts';
import { HomepageReturnLink } from '../../components/homepage-return-link';
import { RegionCards } from '../site/knowledge';
import { CatalogSearch } from '../site/catalog-search';
import { BlogCard, BlogCover } from './blog-card';
import { BlogArticleBlock } from './blog-article';
import './blog.css';
export function KnowledgeContent({
  posts,
  region,
}: {
  posts: BlogPostSummary[] | null;
  region?: string;
}) {
  const { content: c, t, locale } = useLocale();
  const group = c.regions.find((r) => r.id === region);
  const filtered = group ? posts?.filter((p) => p.region === group.id) : posts;
  return (
    <SitePage
      title={group?.title ?? c.knowledge.title}
      intro={
        group
          ? `${group.count.toLocaleString(locale)} ${t('کشور')} · ${c.knowledge.intro.replace('\n', ' ')}`
          : c.knowledge.intro
      }
      scene={5}
      centerHeading={!group}
    >
      {group ? (
        <CatalogSearch
          items={c.countries.filter((country) => country.region === region)}
          base="countries"
          label={c.countrySearch}
        />
      ) : (
        <RegionCards />
      )}
      <section className="knowledge-articles">
        <h2>{t('مقاله‌ها و راهنماها')}</h2>
        {filtered?.length ? (
          <div className="blog-grid">
            {filtered.map((post, offset) => (
              <BlogCard key={post.id} post={post} offset={offset} />
            ))}
          </div>
        ) : (
          <p className="blog-empty">
            {t(
              posts
                ? group
                  ? 'مقاله‌های این منطقه پس از انتشار نمایش داده می‌شوند.'
                  : 'مقاله‌های تازه پس از انتشار در این بخش نمایش داده می‌شوند.'
                : 'دریافت مقاله‌ها موقتاً امکان‌پذیر نیست.',
            )}
          </p>
        )}
      </section>
    </SitePage>
  );
}
export function ArticleContent({ post: source }: { post: BlogPost }) {
  const { locale, t, content: c } = useLocale();
  const post = localizedPost(source, locale);
  return (
    <InnerPage scene={5} id="main-content" className="blog-page blog-reading">
      <div className="page-return-row">
        <HomepageReturnLink />
        <Link href={c.links.blog} className="pill-button pill-secondary">
          {t('بانک دانش')}{' '}
          <span className="return-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      </div>
      <article>
        <header className="blog-page-header">
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>
              {dateFor(post.publishedAt, locale)}
            </time>
          )}
          {post.category && <p className="eyebrow">{post.category}</p>}
          <h1>{post.title}</h1>
          {post.reviewedAt && (
            <p className="article-meta">
              {t('تاریخ بازبینی:')}{' '}
              <time dateTime={post.reviewedAt}>
                {dateFor(post.reviewedAt, locale)}
              </time>
            </p>
          )}
          <p>{post.description}</p>
        </header>
        <BlogCover image={post.cover} />
        <div className="blog-article-body">
          {post.blocks.map((block, index) => (
            <BlogArticleBlock key={index} block={block} />
          ))}
        </div>
      </article>
    </InnerPage>
  );
}
