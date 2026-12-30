'use client';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import {
  LayoutGrid,
  Mountain,
  Newspaper,
  PanelsTopLeft,
  BriefcaseBusiness,
  Inbox,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function AdminShell({
  active,
  children,
}: {
  active: 'overview' | 'content' | 'posts' | 'opportunities' | 'enquiries';
  children: ReactNode;
}) {
  const { locale, change, t } = useAdminLocale();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[228px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center justify-between gap-5 border-b border-[#284436] bg-[#14291f] p-5 text-white md:block md:border-e md:border-b-0 md:p-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-[#b8ebcb] text-[#14291f]">
            <Mountain size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">
              {t('Faraz Immigration')}
            </p>
            <p className="mt-1 text-xs text-[#bfcec4]"> {t('Admin')} </p>
          </div>
        </Link>
        <div
          className="my-4 inline-flex gap-1 rounded-xl border border-white/25 p-1"
          role="group"
          aria-label={t('Panel language')}
        >
          {(['fa', 'en'] as const).map((value) => (
            <button
              type="button"
              className="rounded-lg px-3 py-1 text-sm aria-pressed:bg-white aria-pressed:text-primary"
              key={value}
              lang={value}
              aria-pressed={value === locale}
              onClick={() => change(value)}
            >
              {value === 'fa' ? 'فارسی' : 'English'}
            </button>
          ))}
        </div>
        <nav
          className="flex flex-wrap gap-1 md:mt-6 md:flex-col"
          aria-label={t('Administration')}
        >
          {[
            {
              id: 'content',
              label: 'Website content',
              href: '/content',
              Icon: PanelsTopLeft,
            },
            { id: 'overview', label: 'Overview', href: '/', Icon: LayoutGrid },
            {
              id: 'opportunities',
              label: 'Opportunities',
              href: '/opportunities',
              Icon: BriefcaseBusiness,
            },
            {
              id: 'enquiries',
              label: 'Enquiries',
              href: '/enquiries',
              Icon: Inbox,
            },
            {
              id: 'posts',
              label: 'Knowledge Hub',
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
              {t(label)}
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
