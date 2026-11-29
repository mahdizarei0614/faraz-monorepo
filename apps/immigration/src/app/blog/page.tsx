import { getPublishedPosts } from '@faraz/api-client';
import { connection } from 'next/server';
import { publicBlogApi } from '../../features/blog/blog-api';
import { KnowledgeContent } from '../../features/blog/knowledge-content';
export default async function Page() {
  await connection();
  const posts = await getPublishedPosts(publicBlogApi()).catch(() => null);
  return <KnowledgeContent posts={posts} />;
}
