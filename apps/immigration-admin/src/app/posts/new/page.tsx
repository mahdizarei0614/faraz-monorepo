import type { Metadata } from 'next';
import { PostEditor } from '@/features/posts/post-editor';

export const metadata: Metadata = { title: 'New post' };

export default function NewPostPage() {
  return <PostEditor />;
}
