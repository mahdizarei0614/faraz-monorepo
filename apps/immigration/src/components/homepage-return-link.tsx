'use client';

import { usePathname } from 'next/navigation';
import { useLocale } from '../features/i18n/locale-provider';
import { navigation } from '../features/i18n/messages';
import {
  homepageSectionForPath,
  homepageReturnHref,
} from '../features/landing/homepage-navigation';

export function HomepageReturnLink() {
  const pathname = usePathname();
  const { locale, t } = useLocale();
  const section = homepageSectionForPath(pathname);
  const target = navigation.find(({ id }) => id === section);
  const label = target
    ? `${t('بازگشت به بخش')} ${target[locale]}`
    : t('بازگشت به فراز');
  return (
    <a
      className="blog-back homepage-return"
      href={homepageReturnHref(pathname)}
    >
      <span className="return-arrow" aria-hidden="true">
        ←
      </span>
      {label}
    </a>
  );
}
