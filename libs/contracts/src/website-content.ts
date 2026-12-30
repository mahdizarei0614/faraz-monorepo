import { z } from 'zod';
import { serviceIcons } from './service-icons';
import { catalogues, navigation, phrasePairs, translate } from './website-copy';

export type ContentLocale = 'fa' | 'en';
type Pair = Record<ContentLocale, string>;
const locales = ['fa', 'en'] as const;
const images = {
  headerLogo: '/images/faraz-mark.webp',
  footerLogo: '/images/faraz-emblem.webp',
  journey: '/images/faraz-journey.webp',
  contactEmblem: '/images/faraz-particle-globe.png',
};
const links = {
  home: '/#overview',
  contact: '/contact',
  roadmap: '/roadmap',
  blog: '/blog',
  disciplines: '/disciplines',
  countries: '/countries',
  opportunities: '/opportunities',
  about: '/about',
};
function defaults(locale: ContentLocale) {
  return {
    ...catalogues[locale],
    courses: [
      'IELTS',
      'TOEFL',
      'German',
      'French',
      'Spanish',
      'Portuguese',
      'Chinese',
      'Japanese',
    ].map((slug, i) => ({
      slug,
      title:
        locale === 'fa'
          ? [
              'آیلتس',
              'تافل',
              'آلمانی',
              'فرانسوی',
              'اسپانیایی',
              'پرتغالی',
              'چینی',
              'ژاپنی',
            ][i]!
          : slug,
      capacity: i === 0 ? 1 : 0,
    })),
    consultations: {
      regular:
        locale === 'fa' ? 'زمان انتظار حدود ۱ تا ۲ ماه' : 'About 1–2 months',
      vip: locale === 'fa' ? 'زمان انتظار حدود ۱ تا ۲ هفته' : 'About 1–2 weeks',
    },
    services: catalogues[locale].services.map((service) => ({
      ...service,
      fullDescription: '',
      contactLabel: '',
      icon: service.slug,
    })),
    images,
    links,
    navigation: Object.fromEntries([
      ['overview', locale === 'fa' ? 'خانه' : 'Home'],
      ...navigation.map((row) => [row.id, row[locale]]),
    ]),
  };
}
export type WebsiteField = {
  id: string;
  group: string;
  name: string;
  context: Pair;
  defaults: Pair;
  kind: 'text' | 'lines' | 'number' | 'link' | 'image' | 'region' | 'service';
};
type Path = (string | number)[];
const fields = new Map<string, WebsiteField>();
const paths = new Map<string, Partial<Record<ContentLocale, Path>>>();
const phraseIds = new Map<string, string>();
const hiddenKeys = new Set([
  'slug',
  'id',
  'sourceRef',
  'sourceRefs',
  'imageRef',
  'imageRefs',
]);
const groups: Record<string, string> = {
  courses: 'services',
  consultations: 'services',
  servicesIntro: 'services',
  servicesPage: 'services',
  disciplineHeadings: 'disciplines',
  disciplineSearch: 'disciplines',
  disciplinesIntro: 'disciplines',
  countrySearch: 'countries',
  countriesIntro: 'countries',
  regions: 'knowledge',
};
function visit(
  value: unknown,
  locale: ContentLocale,
  path: Path,
  segments: string[],
  context: string,
) {
  const name = String(path.at(-1)),
    top = String(path[0]),
    id = segments.join('/');
  if (Array.isArray(value) && value.some((item) => typeof item !== 'string')) {
    value.forEach((item, index) =>
      visit(
        item,
        locale,
        [...path, index],
        [...segments, String(item.slug ?? item.id ?? index)],
        String(item.title ?? context),
      ),
    );
    return;
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value))
      if (!hiddenKeys.has(key))
        visit(child, locale, [...path, key], [...segments, key], context);
    return;
  }
  const kind =
    top === 'images'
      ? 'image'
      : name === 'href' || top === 'links'
        ? 'link'
        : Array.isArray(value)
          ? 'lines'
          : typeof value === 'number'
            ? 'number'
            : name === 'region'
              ? 'region'
              : name === 'service'
                ? 'service'
                : 'text';
  const field = fields.get(id) ?? {
    id,
    group: groups[top] ?? top,
    name,
    context: { fa: '', en: '' },
    defaults: { fa: '', en: '' },
    kind,
  };
  field.defaults[locale] = Array.isArray(value)
    ? value.join('\n')
    : String(value ?? '');
  field.context[locale] = context;
  fields.set(id, field);
  paths.set(id, { ...paths.get(id), [locale]: path });
}
for (const locale of locales) visit(defaults(locale), locale, [], [], '');
for (const [original, fa, en] of phrasePairs) {
  if (!original) continue;
  const id = 'phrase/' + original;
  fields.set(id, {
    id,
    group: 'interface',
    name: 'phrase',
    kind: 'text',
    context: { fa: '', en: '' },
    defaults: { fa, en },
  });
  for (const alias of [fa, en, original]) if (alias) phraseIds.set(alias, id);
}
export const websiteFields = Array.from(fields.values());
export const contentChangeSchema = z
  .object({
    id: z.string().refine((id) => fields.has(id), 'Unknown field'),
    locale: z.enum(locales),
    previous: z.string().max(20000).nullable(),
    value: z.string().max(20000).nullable(),
  })
  .superRefine(({ id, value, locale }, ctx) => {
    const field = fields.get(id);
    if (!field || value === null) return;
    let valid = true;
    if (paths.has(id) && !paths.get(id)?.[locale]) valid = false;
    if (field.kind === 'number') valid = /^\d{1,6}$/.test(value);
    if (field.kind === 'link')
      valid =
        /^(?:\/(?!\/)[^\\\s]*|https:\/\/[^\s\\]+|mailto:[^\s]+@[^\s]+|tel:\+?[\d\s()-]+)$/i.test(
          value,
        );
    if (field.kind === 'image')
      valid =
        Object.values(images).includes(value) ||
        /^\/blog\/media\/[\da-f-]{36}$/.test(value);
    if (field.kind === 'region')
      valid = catalogues.en.regions.some((r) => r.id === value);
    if (field.kind === 'service')
      valid = catalogues.en.services.some((r) => r.slug === value);
    if (field.group === 'services' && field.name === 'icon')
      valid = Object.hasOwn(serviceIcons, value);
    if (field.name === 'capacity') valid = /^[01]$/.test(value);
    if (field.name === 'code') valid = /^[A-Z]{2}$/.test(value);
    if (!valid)
      ctx.addIssue({
        code: 'custom',
        message: 'Invalid value for this field.',
      });
  });
export type ContentChange = z.infer<typeof contentChangeSchema>;
export const contentChangesSchema = z
  .array(contentChangeSchema)
  .min(1)
  .max(websiteFields.length * locales.length);
export const contentValuesSchema = z.record(
  z.string(),
  z.object({ fa: z.string().optional(), en: z.string().optional() }),
);
export type ContentValues = z.infer<typeof contentValuesSchema>;
export function websiteContent(locale: ContentLocale, values: ContentValues) {
  const content = structuredClone(defaults(locale));
  for (const [id, pair] of Object.entries(values)) {
    const value = pair[locale],
      path = paths.get(id)?.[locale],
      field = fields.get(id);
    if (value === undefined || !path?.length || !field) continue;
    let parent = content as unknown as Record<string, unknown>;
    for (const key of path.slice(0, -1))
      parent = parent[key] as Record<string, unknown>;
    parent[path[path.length - 1]!] =
      field.kind === 'number'
        ? Number(value)
        : field.kind === 'lines'
          ? value
            ? value.split('\n')
            : []
          : value;
  }
  return content;
}
export function websitePhraseId(text: string) {
  return fields.has('phrase/' + text) ? 'phrase/' + text : phraseIds.get(text);
}

export function websiteText(
  text: string,
  locale: ContentLocale,
  values: ContentValues,
) {
  const id = websitePhraseId(text);
  // Explicit keys take precedence over aliases shared by several phrases.
  if (id) return values[id]?.[locale] ?? fields.get(id)!.defaults[locale];
  return translate(text, locale);
}

export function normalizeSearch(value: string) {
  return value
    .normalize('NFKC')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s\u200c]+/g, '')
    .toLocaleLowerCase('fa');
}
