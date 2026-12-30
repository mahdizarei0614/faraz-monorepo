import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { websiteContent } from '@faraz/contracts';
import { roadmapSteps, type Guide } from './guide-types';
import {
  guideKeys,
  readGuide,
  guideFields,
  editorChangeSchema,
} from '@faraz/guides';

const guides: Record<string, Guide> = Object.fromEntries(
  guideKeys.map((key) => [key, readGuide(key)!.fa]),
);
const english = websiteContent('en', {});
const activeCountries = english.countries.filter(
  (c) => c.slug !== 'saudi-arabia',
);
describe('Faraz guide catalogue', () => {
  it('includes every published destination, discipline, service, pathway and stage', () => {
    const keys = ['about', ...roadmapSteps.map((k) => 'roadmap/' + k)];
    for (const [group, records] of Object.entries({
      countries: activeCountries,
      disciplines: english.disciplines,
      services: english.services,
      pathways: english.pathways,
    })) {
      keys.push(...records.map((record) => group + '/' + record.slug));
    }
    expect(Object.keys(guides).sort()).toEqual(keys.sort());
    for (const region of english.regions)
      expect(
        activeCountries.filter((p) => p.region === region.id),
      ).toHaveLength(region.count);
  });
  it('resolves editorial links, images, notices and both reading modes', () => {
    const image = (path: string) =>
      expect(
        existsSync(
          'apps/immigration/public/' +
            (path.startsWith('/') ? path.slice(1) : 'guides/' + path),
        ),
        path,
      ).toBe(true);
    for (const [key, guide] of Object.entries(guides)) {
      const en = readGuide(key)!.en;
      expect(en.sections.length, key).toBe(guide.sections.length);
      expect(JSON.stringify(en), key).not.toMatch(/[\u0600-\u06ff]/);
      for (const type of ['q', 'table', 'image', 'href']) {
        const count = (page: Guide) =>
          page.sections
            .flatMap((section) => section.items)
            .filter((item) => typeof item === 'object' && type in item).length;
        expect(count(en), key + ' ' + type).toBe(count(guide));
      }
      expect(en.sources.map((x) => x[1])).toEqual(
        guide.sources.map((x) => x[1]),
      );
      expect(guideFields(key).length).toBeGreaterThan(0);

      expect(en.title).toBeTruthy();
      expect(en.sections.length).toBeGreaterThan(0);
      expect(JSON.stringify(guide)).not.toMatch(
        /راهنمای سایت‌ساز|نمایش داده نشود|دستور طراحی|غیرقابل انتشار|تصویر شماتیک/,
      );
      if (guide.image) image(guide.image);
      for (const [, url] of [
        ...guide.sources,
        ...(guide.notice?.sources ?? []),
      ])
        expect(new URL(url!).protocol).toMatch(/^https?:$/);
      for (const section of guide.sections) {
        expect(section.items.length, key + ' ' + section.title).toBeGreaterThan(
          0,
        );
        if (section.columns) expect(section.columns).toHaveLength(4);
        for (const item of section.items) {
          if (typeof item === 'string') continue;
          if ('image' in item) image(item.image);
          if (
            'href' in item &&
            item.href.startsWith('/') &&
            item.href.split('/').length > 2
          )
            expect(guides[item.href.slice(1)], item.href).toBeDefined();
          if (
            'table' in item &&
            item.layout &&
            ['exams', 'registration'].includes(item.layout)
          )
            item.table
              .flat()
              .forEach((_, i) =>
                image(
                  'block-' +
                    (item.layout === 'exams' ? 15 : 4) +
                    '-' +
                    i +
                    '.webp',
                ),
              );
        }
      }
    }
  });
});

it('edits translated page content without changing the source or executable paths', () => {
  const key = 'services/roadmap';
  const title = 'guides/' + key + '/sections/0/title';
  const original = readGuide(key)!;
  const changed = readGuide(key, { [title]: { en: 'My plan' } })!;
  expect(changed.en.sections[0]?.title).toBe('My plan');
  expect(changed.fa).toEqual(original.fa);
  expect(readGuide(key)).toEqual(original);
  const accepts = (id: string, value: string) =>
    editorChangeSchema.safeParse({ id, locale: 'en', value, previous: null })
      .success;
  expect(accepts(title, 'Next step')).toBe(true);
  expect(accepts('guides/' + key + '/sections/999/title', 'Fake')).toBe(false);
  const href = guideFields(key).find((field) => field.kind === 'link')!.id;
  expect(accepts(href, '/contact')).toBe(true);
  expect(accepts(href, 'javascript:alert(1)')).toBe(false);
  expect(accepts(href, '//example.org')).toBe(false);
});

it('keeps the translation in reading order and reuses the consultation settings', () => {
  for (const lang of ['fa', 'en'] as const) {
    for (const key of guideKeys) {
      const fields = guideFields(key, lang);
      expect(new Set(fields.map((f) => f.id)).size, key).toBe(fields.length);
      const page = readGuide(key)![lang];
      const ordered = fields
        .filter((f) => f.path[0] === 'sections' && f.name === 'title')
        .map((f) => f.defaults[lang]);
      expect(ordered, key).toEqual(page.sections.map((s) => s.title));
    }
    expect(
      guideFields('services/consultation', lang)
        .filter((f) => f.id.startsWith('consultations/'))
        .map((f) => f.id),
    ).toEqual(['consultations/regular', 'consultations/vip']);
  }
});
