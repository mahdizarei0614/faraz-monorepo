'use client';
import { useLocale } from '../i18n/locale-provider';
import type { BlogPostSummary } from '@faraz/contracts';
import Link from 'next/link';
import { BlogCarousel } from './blog-carousel';
import './blog.css';

export function BlogSection({ posts }: { posts: BlogPostSummary[] | null }) {
  const { content: c, t } = useLocale();
  return (
    <section
      id="blog"
      className="landing-section blog-section"
      aria-labelledby="blog-heading"
      tabIndex={-1}
    >
      <div className="section-heading">
        <h2 id="blog-heading">{c.knowledge.title}</h2>
        <p>{c.knowledge.intro}</p>
      </div>
      {posts ? (
        <BlogCarousel posts={posts} />
      ) : (
        <p className="blog-empty">
          {t('دریافت مقاله‌ها موقتاً امکان‌پذیر نیست.')}
        </p>
      )}
      <Link
        className="pill-button pill-secondary blog-more"
        href={c.links.blog}
      >
        {t('مشاهده بیشتر')} <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}
