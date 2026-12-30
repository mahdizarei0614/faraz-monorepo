import { describe, expect, it } from 'vitest';
import {
  contentChangeSchema,
  websiteContent,
  websiteFields,
  websiteText,
} from './website-content';
describe('website content', () => {
  it('edits both catalogues independently without changing the shipped defaults', () => {
    const values = {
      'hero/title': { fa: 'متن آزمایشی' },
      'countries/canada/title': { en: 'Canada guide' },
    };
    expect(websiteContent('fa', values).hero.title).toBe('متن آزمایشی');
    expect(
      websiteContent('en', values).countries.find((c) => c.slug === 'canada')
        ?.title,
    ).toBe('Canada guide');
    expect(websiteContent('en', values).hero.title).toBe(
      websiteContent('en', {}).hero.title,
    );
    expect(websiteContent('fa', {}).hero.title).not.toBe('متن آزمایشی');
  });
  it('supports empty copy, new lines, navigation, and interface labels', () => {
    expect(
      websiteContent('en', { 'navigation/faq': { en: 'Our steps' } }).navigation
        .faq,
    ).toBe('Our steps');
    expect(
      websiteContent('en', { 'about/subjects': { en: 'A\nB' } }).about.subjects,
    ).toEqual(['A', 'B']);
    expect(websiteText('کشور', 'en', {})).toBe('Country');
    expect(websiteText('تعداد کشورها', 'en', {})).toBe('countries');
    expect(
      websiteText('تماس مستقیم', 'en', { 'phrase/تماس مستقیم': { en: '' } }),
    ).toBe('');
  });
  it('keeps service page overrides independent by service and language', () => {
    const edits = {
      'services/roadmap/contactLabel': { en: 'Discuss my roadmap' },
      'services/roadmap/icon': { en: 'language' },
    };
    const roadmap = websiteContent('en', edits).services.find(
      (s) => s.slug === 'roadmap',
    );
    expect(roadmap?.contactLabel).toBe('Discuss my roadmap');
    expect(roadmap?.icon).toBe('language');
    expect(
      websiteContent('fa', edits).services.find((s) => s.slug === 'roadmap')
        ?.icon,
    ).toBe('roadmap');
    expect(websiteContent('en', edits).services[0]?.contactLabel).toBe('');
    const change = {
      id: 'services/roadmap/icon',
      locale: 'en',
      previous: null,
    };
    expect(
      contentChangeSchema.safeParse({ ...change, value: 'language' }).success,
    ).toBe(true);
    expect(
      contentChangeSchema.safeParse({ ...change, value: 'unknown' }).success,
    ).toBe(false);
  });
  it('accepts known editorial fields and rejects executable links and unknown keys', () => {
    const parse = (id: string, value: string) =>
      contentChangeSchema.safeParse({ id, locale: 'fa', value, previous: null })
        .success;
    expect(parse('images/headerLogo', '/images/faraz-mark.webp')).toBe(true);
    expect(parse('links/contact', 'javascript:alert(1)')).toBe(false);
    expect(parse('links/contact', '//example.org')).toBe(false);
    expect(parse('__proto__', 'bad')).toBe(false);
    expect(
      websiteFields.every((field) => !field.id.includes('sourceRef')),
    ).toBe(true);
  });
});
