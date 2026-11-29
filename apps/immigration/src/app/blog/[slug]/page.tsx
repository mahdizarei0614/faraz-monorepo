import { getPublishedPost } from '@faraz/api-client';
import { blogSlugSchema } from '@faraz/contracts';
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
  return post ? { title: post.title, description: post.description } : {};
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const post = await readPost((await params).slug);
  if (!post) notFound();

  return <ArticleContent post={post} />;
}
