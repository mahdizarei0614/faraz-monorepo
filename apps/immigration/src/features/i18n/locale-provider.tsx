'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  websiteContent,
  websiteText,
  type ContentValues,
} from '@faraz/contracts';
import { flushSync } from 'react-dom';
import { usePathname } from 'next/navigation';
import { LocaleTransition } from './locale-transition';
import {
  directionFor,
  localeCookie,
  localeWillChange,
  localeDidChange,
  localeTransitionEnd,
  type Locale,
} from './messages';
type LocaleContextValue = {
  locale: Locale;
  direction: 'rtl' | 'ltr';
  content: ReturnType<typeof websiteContent>;
  t: (text: string) => string;
  setLocale: (locale: Locale) => void;
};
const LocaleContext = createContext<LocaleContextValue | null>(null);
export function LocaleProvider({
  initialLocale,
  values,
  children,
}: {
  initialLocale: Locale;
  values: ContentValues;
  children: ReactNode;
}) {
  const [locale, setValue] = useState(initialLocale);
  const current = useRef(initialLocale);
  const transition = useRef<LocaleTransition | null>(null);
  const pathname = usePathname();
  const setLocale = useCallback((next: Locale) => {
    if (current.current === next) return;
    current.current = next;
    transition.current ??= new LocaleTransition();
    transition.current.run(
      () => {
        window.dispatchEvent(new Event(localeWillChange));
        document.documentElement.lang = next;
        document.documentElement.dir = directionFor(next);
        document.cookie = `${localeCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
        const switchFocused = document.activeElement?.matches(
          '.toolbar-glass > .language-switch button',
        );
        flushSync(() => setValue(next));
        if (switchFocused) {
          document
            .querySelector<HTMLButtonElement>(
              '.toolbar-glass > .language-switch button[aria-pressed="true"]',
            )
            ?.focus({ preventScroll: true });
        }
        window.dispatchEvent(new Event(localeDidChange));
      },
      () => window.dispatchEvent(new Event(localeTransitionEnd)),
    );
  }, []);
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = directionFor(locale);
  }, [locale]);
  useEffect(() => {
    const title = document
      .querySelector('main h1')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();
    if (title)
      document.title = `${title} · ${websiteText('فراز', locale, values)}`;
  }, [locale, pathname, values]);
  useEffect(
    () => () => {
      transition.current?.dispose();
    },
    [],
  );
  const value = useMemo(
    () => ({
      locale,
      direction: directionFor(locale),
      content: websiteContent(locale, values),
      t: (text: string) => websiteText(text, locale, values),
      setLocale,
    }),
    [locale, setLocale, values],
  );
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}
export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('LocaleProvider is required.');
  return value;
}
export function Text({ value }: { value: string }) {
  const { t } = useLocale();
  return <>{t(value)}</>;
}
export function LanguageSwitch() {
  const { locale, t, setLocale } = useLocale();
  return (
    <div
      className="language-switch"
      role="group"
      aria-label={t('زبان وب‌سایت')}
    >
      {(['fa', 'en'] as const).map((value) => (
        <button
          type="button"
          key={value}
          aria-pressed={locale === value}
          aria-label={t(
            value === 'fa' ? 'تغییر زبان به فارسی' : 'تغییر زبان به انگلیسی',
          )}
          onClick={() => setLocale(value)}
        >
          {t(value === 'fa' ? 'فارسی' : 'انگلیسی')}
        </button>
      ))}
    </div>
  );
}
