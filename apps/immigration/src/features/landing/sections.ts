import { navigation } from '../i18n/messages';

type DestinationId = 'overview' | (typeof navigation)[number]['id'];
export type SectionId = Exclude<DestinationId, 'services'>;

export const sectionScenes = {
  overview: 0,
  services: 8,
  disciplines: 9,
  countries: 7,
  pathways: 1,
  faq: 4,
  opportunities: 3,
  blog: 5,
  about: 2,
  contact: 6,
} as const satisfies Record<DestinationId, number>;

export const sections = [
  { id: 'overview' as const },
  ...navigation.filter((item) => item.id !== 'services'),
].map(({ id }) => ({
  id,
  visualScene: sectionScenes[id],
}));

export const sectionChangeEvent = 'faraz-section-change';
export const faqSphereChangeEvent = 'faraz-faq-sphere-change';
export const sceneTransitionDuration = 1.76;
