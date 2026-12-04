import { readAdminLocale } from '@/features/i18n/admin-locale.server';
import { getAdminPost } from '@faraz/api-client';
import { notFound } from 'next/navigation';
import { adminBlogApi } from '@/features/posts/blog-api';
import { PostEditor } from '@/features/posts/post-editor';

export async function generateMetadata() {
  const { t } = await readAdminLocale();
  return { title: t('Edit post') };
}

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
