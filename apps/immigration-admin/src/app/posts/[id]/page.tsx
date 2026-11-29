import { getAdminPost } from '@faraz/api-client';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { adminBlogApi } from '@/features/posts/blog-api';
import { PostEditor } from '@/features/posts/post-editor';

export const metadata: Metadata = { title: 'Edit post' };

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const post = await getAdminPost(adminBlogApi(), id);
  if (!post) notFound();

  return <PostEditor key={post.id} initial={post} />;
}
