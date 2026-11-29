import { AdminShell } from '@/components/admin-shell';
import type { ReactNode } from 'react';

export default function PostsLayout({ children }: { children: ReactNode }) {
  return <AdminShell active="posts">{children}</AdminShell>;
}
