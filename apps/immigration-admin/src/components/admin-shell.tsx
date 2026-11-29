import { LayoutGrid, Mountain, Newspaper } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function AdminShell({
  active,
  children,
}: {
  active: 'overview' | 'posts' | 'opportunities' | 'enquiries';
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[228px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center justify-between gap-5 border-b border-[#284436] bg-[#14291f] p-5 text-white md:block md:border-e md:border-b-0 md:p-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-[#b8ebcb] text-[#14291f]">
            <Mountain size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">
              Faraz Immigration
            </p>
            <p className="mt-1 text-xs text-[#bfcec4]">Admin</p>
          </div>
        </Link>
        <nav
          className="flex gap-1 md:mt-10 md:flex-col"
          aria-label="Administration"
        >
          {[
            { id: 'overview', label: 'Overview', href: '/', Icon: LayoutGrid },
            {
              id: 'opportunities',
              label: 'Opportunities',
              href: '/opportunities',
              Icon: LayoutGrid,
            },
            {
              id: 'enquiries',
              label: 'Enquiries',
              href: '/enquiries',
              Icon: Newspaper,
            },
            {
              id: 'posts',
              label: 'Blog posts',
              href: '/posts',
              Icon: Newspaper,
            },
          ].map(({ id, label, href, Icon }) => (
            <Link
              key={id}
              href={href}
              aria-current={active === id ? 'page' : undefined}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#daeadf] hover:bg-white/10 aria-[current=page]:bg-[#d6f0df]/15 aria-[current=page]:text-white"
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="mx-auto w-full min-w-0 max-w-7xl px-5 py-8 sm:px-9 md:py-12">
        {children}
      </main>
    </div>
  );
}
