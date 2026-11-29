import { AdminShell } from '@/components/admin-shell';
import type { ReactNode } from 'react';
import '@/features/opportunities/opportunities.css';
export default function Layout({ children }: { children: ReactNode }) {
  return <AdminShell active="opportunities">{children}</AdminShell>;
}
