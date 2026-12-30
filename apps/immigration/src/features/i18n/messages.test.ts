import { expect, it } from 'vitest';
import {
  catalogues,
  translate,
  navigation,
  directionFor,
  digitsFor,
} from './messages';
it('has a translated counterpart for every supplied catalog record with stable identifiers', () => {
  for (const key of [
    'services',
    'disciplines',
    'countries',
    'pathways',
  ] as const) {
    expect(catalogues.en[key].map((item) => item.slug)).toEqual(
      catalogues.fa[key].map((item) => item.slug),
    );
    expect(
      catalogues.en[key].every(
        (item) =>
          /[a-z]/i.test(item.title) && !/[\u0600-\u06ff]/.test(item.title),
      ),
    ).toBe(true);
  }
  expect(
    catalogues.fa.about.subjects.every((text) => !/[a-z]/i.test(text)),
  ).toBe(true);
});
it('translates known server props in both directions without altering identifiers', () => {
  expect(translate('Faraz International Department', 'fa')).toBe(
    'دپارتمان بین الملل فراز',
  );
  expect(translate('رشته‌های تحت پوشش', 'en')).toBe('Covered disciplines');
  expect(translate('Canada', 'fa')).toBe('کانادا');
  expect(translate('info@farazinternational.com', 'fa')).toBe(
    'info@farazinternational.com',
  );
  expect(directionFor('en')).toBe('ltr');
  expect(directionFor('fa')).toBe('rtl');
});
it('lists the nine homepage destinations in editorial navigation order', () => {
  expect(navigation.map(({ id }) => id)).toEqual([
    'services',
    'disciplines',
    'countries',
    'pathways',
    'faq',
    'opportunities',
    'blog',
    'about',
    'contact',
  ]);
});

it('preserves the supplied service summaries and both lines of the contact introductions', () => {
  expect(
    catalogues.fa.services.find(
      (item) => item.slug === 'scientific-preparation',
    )?.description,
  ).toBe('همراهی و منتورینگ در تهیه مقاله علمی متناسب با هدف بین‌المللی شما.');
  for (const catalogue of Object.values(catalogues))
    expect(catalogue.contact.intro.split('\n')).toHaveLength(2);
});

it('keeps empty form fields empty when switching language', () => {
  expect(translate('', 'en')).toBe('');
  expect(translate('', 'fa')).toBe('');
  const paragraph = catalogues.en.about.tabs[1]?.paragraphs[1];
  expect(paragraph).toBeTruthy();
  expect(translate(paragraph ?? '', 'fa')).toContain(
    'بررسی‌های آماری داخلی فراز',
  );
});

it('displays numbers in the reading language, including chapter numbers and amounts', () => {
  expect(digitsFor('01 ـ بررسی ١٢ و ۳۴', 'fa')).toBe('۰۱ ـ بررسی ۱۲ و ۳۴');
  expect(digitsFor('۰۵. English ١٢', 'en')).toBe('05. English 12');
});
