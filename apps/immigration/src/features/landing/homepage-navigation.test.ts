import { describe, expect, it } from 'vitest';
import { homepageReturnHref } from './homepage-navigation';
import { sections, sectionScenes } from './sections';

it('gives neighboring chapters different scenes and reserves the calm field for Contact', () => {
  for (const [index, current] of sections.entries()) {
    expect(current.visualScene).not.toBe(sections[index - 1]?.visualScene);
    expect(current.visualScene === sectionScenes.contact).toBe(
      current.id === 'contact',
    );
  }
  expect(sectionScenes.opportunities).toBe(3);
});

describe('inner-page returns land on the full homepage', () => {
  it.each([
    ['/pathways/study', '/#pathways'],
    ['/pathways', '/#pathways'],
    ['/services/consultation', '/#services'],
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
