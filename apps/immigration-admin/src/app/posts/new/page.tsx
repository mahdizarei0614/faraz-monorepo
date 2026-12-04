import { readAdminLocale } from '@/features/i18n/admin-locale.server';
import { PostEditor } from '@/features/posts/post-editor';

export async function generateMetadata() {
  const { t } = await readAdminLocale();
  return { title: t('New post') };
}

export default function NewPostPage() {
  return <PostEditor />;
}
