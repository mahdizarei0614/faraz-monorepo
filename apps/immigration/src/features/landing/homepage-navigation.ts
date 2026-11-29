import { sections } from './sections';

type SectionId = (typeof sections)[number]['id'];
const sectionByRoute: Readonly<Record<string, SectionId>> = {
  services: 'services',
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

export function homepageSectionForPath(pathname: string): SectionId {
  const route = pathname.split(/[?#]/)[0]?.split('/').filter(Boolean)[0] ?? '';
  return Object.hasOwn(sectionByRoute, route)
    ? (sectionByRoute[route] ?? 'overview')
    : 'overview';
}

export function homepageReturnHref(pathname: string) {
  return `/#${homepageSectionForPath(pathname)}`;
}
