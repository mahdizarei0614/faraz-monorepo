import { sections, type SectionId } from './sections';
const sectionByRoute: Readonly<Record<string, SectionId>> = {
  disciplines: 'disciplines',
  about: 'about',
  pathways: 'pathways',
  countries: 'countries',
  opportunities: 'opportunities',
  roadmap: 'faq',
  blog: 'blog',
  contact: 'contact',
  consultation: 'contact',
};

export function servicesHref(from?: string | null, slug?: string) {
  const origin = sections.find(({ id }) => id === from)?.id;
  const path = slug ? '/services/' + encodeURIComponent(slug) : '/services';
  return origin && origin !== 'overview' ? path + '?from=' + origin : path;
}

// A card on the landing page skips the catalogue, so Back should skip it too.
export function homepageServiceHref(slug: string) {
  return servicesHref('services', slug) + '&via=home';
}

export function serviceReturnHref(from: string | null, via: string | null) {
  return via === 'home'
    ? homepageReturnHref('/services', from)
    : servicesHref(from);
}

export function homepageSectionForPath(
  pathname: string,
  from?: string | null,
): SectionId {
  const route = pathname.split(/[?#]/)[0]?.split('/').filter(Boolean)[0] ?? '';
  if (route === 'services')
    return sections.find(({ id }) => id === from)?.id ?? 'overview';
  return Object.hasOwn(sectionByRoute, route)
    ? (sectionByRoute[route] ?? 'overview')
    : 'overview';
}

export function homepageReturnHref(pathname: string, from?: string | null) {
  return `/#${homepageSectionForPath(pathname, from)}`;
}
