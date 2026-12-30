import { describe, expect, it } from 'vitest';
import {
  homepageReturnHref,
  homepageServiceHref,
  serviceReturnHref,
  servicesHref,
} from './homepage-navigation';
import { sections, sectionScenes } from './sections';

it('gives every homepage chapter its own particle scene', () => {
  expect(new Set(sections.map(({ visualScene }) => visualScene)).size).toBe(
    sections.length,
  );
  expect(sectionScenes.contact).toBe(6);
  expect(sectionScenes.opportunities).toBe(3);
});

describe('inner-page returns land on the full homepage', () => {
  it.each([
    ['/pathways/study', '/#pathways'],
    ['/pathways', '/#pathways'],
    ['/services', '/#overview'],
    ['/disciplines/genetics', '/#disciplines'],
    ['/countries/canada', '/#countries'],
    ['/opportunities/example', '/#opportunities'],
    ['/about', '/#about'],
    ['/contact', '/#contact'],
    ['/consultation?pathway=study', '/#contact'],
    ['/roadmap', '/#faq'],
    ['/blog/example-article', '/#blog'],
    ['/blog/regions/europe', '/#blog'],
    ['/unknown', '/#overview'],
    ['/constructor', '/#overview'],
    ['/__proto__', '/#overview'],
  ])(
    'returns %s to %s, with all landing sections available',
    (path, expected) => {
      const href = homepageReturnHref(path);
      expect(href).toBe(expected);
      const url = new URL(href, 'https://faraz.example');
      expect(url.pathname).toBe('/');
      expect(sections.some(({ id }) => `#${id}` === url.hash)).toBe(true);
    },
  );
});

it('restores Services to the landing sequence and carries valid origins across service pages', () => {
  expect(sections.map(({ id }) => id).slice(0, 3)).toEqual([
    'overview',
    'services',
    'disciplines',
  ]);
  expect(sections.map(({ visualScene }) => visualScene)).toContain(
    sectionScenes.services,
  );
  expect(servicesHref('countries')).toBe('/services?from=countries');
  expect(servicesHref('countries', 'roadmap')).toBe(
    '/services/roadmap?from=countries',
  );
  expect(homepageReturnHref('/services', 'countries')).toBe('/#countries');
  expect(servicesHref('services')).toBe('/services?from=services');
  expect(homepageReturnHref('/services', '//example.org')).toBe('/#overview');
});

it('returns direct service cards to their chapter and catalogue cards to their catalogue', () => {
  const direct = new URL(
    homepageServiceHref('roadmap'),
    'https://faraz.example',
  );
  expect(direct.pathname).toBe('/services/roadmap');
  expect(
    serviceReturnHref(
      direct.searchParams.get('from'),
      direct.searchParams.get('via'),
    ),
  ).toBe('/#services');
  expect(serviceReturnHref('services', null)).toBe('/services?from=services');
  expect(serviceReturnHref('countries', null)).toBe('/services?from=countries');
  expect(serviceReturnHref(null, null)).toBe('/services');
});
