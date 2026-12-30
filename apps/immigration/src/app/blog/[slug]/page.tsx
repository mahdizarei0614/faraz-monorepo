import { getRelatedPosts, getPublishedPost } from '@faraz/api-client';
import { getRequestLocale } from '../../../features/i18n/request-locale';
import { localizedPost, blogSlugSchema } from '@faraz/contracts';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { publicBlogApi } from '../../../features/blog/blog-api';
import { ArticleContent } from '../../../features/blog/knowledge-content';
import '../../../features/blog/blog.css';

type PostPageProps = { params: Promise<{ slug: string }> };
const readPost = cache((slug: string) =>
  blogSlugSchema.safeParse(slug).success
    ? getPublishedPost(publicBlogApi(), slug)
    : Promise.resolve(null),
);

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const post = await readPost((await params).slug);
  if (!post) return {};
  const lang = await getRequestLocale();
  const { title, description } = localizedPost(post, lang);
  const seo = lang === 'fa' ? post.editorial : post.english;
  return {
    title: seo?.seoTitle || title,
    description: seo?.meta || description,
    alternates: { canonical: '/blog/' + post.slug },
  };
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const post = await readPost((await params).slug);
  if (!post) notFound();

  const related = await getRelatedPosts(publicBlogApi(), post.slug).catch(
    () => [],
  );
  return <ArticleContent post={post} related={related} />;
}
