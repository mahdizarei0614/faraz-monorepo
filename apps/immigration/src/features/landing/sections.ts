import { navigation } from '../i18n/messages';

export type SectionId = 'overview' | (typeof navigation)[number]['id'];

export const sectionScenes = {
  overview: 0,
  services: 2,
  disciplines: 5,
  countries: 2,
  pathways: 1,
  faq: 4,
  opportunities: 3,
  blog: 5,
  about: 7,
  contact: 6,
} as const satisfies Record<SectionId, number>;

export const sections = [{ id: 'overview' as const }, ...navigation].map(
  ({ id }) => ({
    id,
    visualScene: sectionScenes[id],
  }),
);

export const sectionChangeEvent = 'faraz-section-change';
export const faqSphereChangeEvent = 'faraz-faq-sphere-change';
export const sceneTransitionDuration = 1.76;
