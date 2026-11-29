import { getPublishedPosts } from '@faraz/api-client';
import { siteContent as c } from '@faraz/contracts';
import { notFound } from 'next/navigation';
import { publicBlogApi } from '../../../../features/blog/blog-api';
import { KnowledgeContent } from '../../../../features/blog/knowledge-content';
export default async function Page({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region } = await params;
  if (!c.regions.some((r) => r.id === region)) notFound();
  const posts = await getPublishedPosts(publicBlogApi()).catch(() => null);
  return <KnowledgeContent posts={posts} region={region} />;
}
