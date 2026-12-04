'use client';
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { adminText, type AdminLocale } from './admin-words';
import { websiteContent, type ContentValues } from '@faraz/contracts';
const Context = createContext<{
  locale: AdminLocale;
  content: ReturnType<typeof websiteContent>;
  change: (locale: AdminLocale) => void;
} | null>(null);
export function AdminLocaleProvider({
  initial,
  values,
  children,
}: {
  initial: AdminLocale;
  values: ContentValues;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initial);
  const content = useMemo(
    () => websiteContent(locale, values),
    [locale, values],
  );
  const router = useRouter();
  function change(next: AdminLocale) {
    if (next === locale) return;
    document.cookie =
      'faraz-admin-locale=' + next + '; Path=/; Max-Age=31536000; SameSite=Lax';
    document.documentElement.dir = next === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
    setLocale(next);
    router.refresh();
  }
  return (
    <Context.Provider value={{ locale, change, content }}>
      {children}
    </Context.Provider>
  );
}
export function useAdminLocale() {
  const state = useContext(Context);
  if (!state) throw new Error('Admin locale provider is required');
  return { ...state, t: (value: string) => adminText(state.locale, value) };
}
