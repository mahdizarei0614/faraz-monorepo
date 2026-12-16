'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLocale } from '../features/i18n/locale-provider';
import { navigation } from '../features/i18n/messages';
import {
  homepageSectionForPath,
  homepageReturnHref,
  servicesHref,
} from '../features/landing/homepage-navigation';

export function HomepageReturnLink() {
  const pathname = usePathname();
  const { content, t } = useLocale();
  const from = useSearchParams().get('from');
  const serviceDetail = pathname.startsWith('/services/');
  const section = serviceDetail
    ? 'services'
    : homepageSectionForPath(pathname, from);
  const target = navigation.find(({ id }) => id === section);
  const label = target
    ? `${t('بازگشت به بخش')} ${content.navigation[target.id]}`
    : t('بازگشت به فراز');
  return (
    <Link
      className="blog-back homepage-return"
      href={
        serviceDetail ? servicesHref(from) : homepageReturnHref(pathname, from)
      }
    >
      <span className="return-arrow" aria-hidden="true">
        ←
      </span>
      {label}
    </Link>
  );
}
