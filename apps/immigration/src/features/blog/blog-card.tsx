'use client';
import { useLocale } from '../i18n/locale-provider';
import {
  blogImagePath,
  type BlogImage,
  type BlogPostSummary,
} from '@faraz/contracts';
import Image from 'next/image';
import Link from 'next/link';

export function BlogCover({
  image,
  offset = 0,
}: {
  image: BlogImage | null;
  offset?: number;
}) {
  return (
    <div className="blog-cover" data-color={offset % 3}>
      {image ? (
        <Image
          src={blogImagePath(image.id)}
          alt={image.alt}
          fill
          unoptimized
          draggable={false}
        />
      ) : (
        <span className="blog-cover-placeholder" aria-hidden="true" />
      )}
    </div>
  );
}

export function BlogCard({
  post,
  offset,
  tabIndex,
}: {
  post: BlogPostSummary;
  offset: number;
  tabIndex?: number;
}) {
  const { locale, t } = useLocale();
  return (
    <article className="blog-card">
      <Link
        href={`/blog/${post.slug}`}
        tabIndex={tabIndex}
        draggable={false}
        prefetch={false}
      >
        <BlogCover image={post.cover} offset={offset} />
        <div className="blog-card-copy">
          {(post.category || post.reviewedAt) && (
            <div className="article-meta">
              {post.category && <span>{t(post.category)}</span>}
              {post.reviewedAt && (
                <time dateTime={post.reviewedAt}>
                  {t('بازبینی:')}{' '}
                  {new Date(post.reviewedAt + 'T12:00:00Z').toLocaleDateString(
                    locale,
                    { timeZone: 'UTC' },
                  )}
                </time>
              )}
            </div>
          )}
          <h3 title={t(post.title)}>{t(post.title)}</h3>
          <p>{t(post.description)}</p>
        </div>
      </Link>
    </article>
  );
}
