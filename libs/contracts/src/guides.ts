// Imported only by the content editor, the API and public server components.
// The public client receives just the two versions of the requested page.
import { z } from 'zod';
import {
  contentChangeSchema,
  websiteFields,
  type ContentLocale,
  type ContentValues,
  type WebsiteField,
} from './website-content';
import type { Guide } from './guide-types';
import fa from './guides.fa.json';
import en from './guides.en.json';

const sources: Record<ContentLocale, Record<string, Guide>> = { fa, en };
export const guideKeys = Object.keys(sources.fa);
export type GuidePair = Record<ContentLocale, Guide>;
export type GuideField = WebsiteField & {
  page: string;
  path: string[];
  block: string;
  languages: ContentLocale[];
};
const registry = new Map<string, GuideField>();
const pages = new Map<string, GuidePair>();
const byPage = new Map<string, GuideField[]>();
// A translation may split or combine paragraphs. Keep each version in reading order.
const byLocale = new Map<string, Record<ContentLocale, GuideField[]>>();

function prepareGuide(
  key: string,
  source: Guide,
  locale: ContentLocale,
): Guide {
  const guide = structuredClone(source);
  guide.alt ??= '';
  guide.seo ??= '';
  guide.description ??= '';
  if (key === 'about')
    guide.milestones =
      locale === 'fa'
        ? [
            '۱۳۷۴ · آغاز فعالیت مؤسسه فراز',
            '۱۳۹۸ · آغاز فعالیت دپارتمان بین‌الملل',
          ]
        : [
            '1995 · Faraz Institute opens',
            '2019 · The International Department opens',
          ];
  for (const section of guide.sections)
    for (const item of section.items) {
      if (typeof item === 'string' || !('table' in item)) continue;
      if (item.layout === 'exams' || item.layout === 'registration')
        item.images = item.table
          .flat()
          .map(
            (_, i) =>
              '/guides/block-' +
              (item.layout === 'exams' ? 15 : 4) +
              '-' +
              i +
              '.webp',
          );
    }
  return guide;
}

function collect(
  page: string,
  locale: ContentLocale,
  value: unknown,
  path: string[],
  title: string,
  waitTable = false,
) {
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (
        key !== 'layout' &&
        key !== 'columns' &&
        !(page === 'about' && !path.length && key === 'image')
      )
        collect(
          page,
          locale,
          item,
          [...path, key],
          title,
          waitTable ||
            (key === 'table' && 'layout' in value && value.layout === 'wait'),
        );
    }
    return;
  }
  if (typeof value !== 'string') return;
  const last = path.at(-1)!;
  const name = path.includes('sources')
    ? last === '1'
      ? 'href'
      : 'source'
    : path.includes('images')
      ? 'image'
      : path.includes('table')
        ? 'cell'
        : /^\d+$/.test(last)
          ? 'paragraph'
          : last;
  const kind = name === 'image' ? 'image' : name === 'href' ? 'link' : 'text';
  const block =
    path[0] === 'sections'
      ? path[1]!
      : path[0] === 'notice'
        ? 'notice'
        : path[0] === 'sources'
          ? 'sources'
          : ['seo', 'description'].includes(last)
            ? 'seo'
            : 'header';
  // The second row is edited in both the service settings and the article.
  // Reuse the same fields so there is only one published value per language.
  if (waitTable && path.at(-2) === '1') {
    const id = last === '0' ? 'consultations/regular' : 'consultations/vip';
    const shared = websiteFields.find((f) => f.id === id)!;
    const cell = { ...shared, page, name, block, path, languages: [locale] };
    byLocale.get(page)![locale].push(cell);
    return;
  }
  const id = 'guides/' + page + '/' + path.join('/');
  let field = registry.get(id);
  if (!field) {
    field = {
      id,
      group: 'guides',
      kind,
      name,
      path,
      page,
      block,
      context: { fa: '', en: '' },
      defaults: { fa: '', en: '' },
      languages: [],
    };
    registry.set(id, field);
    byPage.get(page)!.push(field);
  }
  byLocale.get(page)![locale].push(field);
  field.languages.push(locale);
  field.context[locale] = title;
  field.defaults[locale] =
    kind === 'image' && value && !value.startsWith('/')
      ? '/guides/' + value
      : value;
}

for (const key of guideKeys) {
  const pair = {} as GuidePair;
  byPage.set(key, []);
  byLocale.set(key, { fa: [], en: [] });
  for (const locale of ['fa', 'en'] as const) {
    const guide = prepareGuide(key, sources[locale][key]!, locale);
    pair[locale] = guide;
    collect(key, locale, guide, [], guide.title);
  }
  pages.set(key, pair);
}

export function guideFields(key: string, locale?: ContentLocale) {
  return (locale ? byLocale.get(key)?.[locale] : byPage.get(key)) ?? [];
}
export function guideField(id: string) {
  return registry.get(id);
}
export const editorFields: WebsiteField[] = [
  ...websiteFields,
  ...registry.values(),
];
export function readGuide(
  page: string,
  values: ContentValues = {},
): GuidePair | undefined {
  const base = pages.get(page);
  if (!base) return;
  const pair = structuredClone(base);
  for (const field of guideFields(page)) {
    const edits = values[field.id];
    if (!edits) continue;
    for (const locale of field.languages) {
      const next = edits[locale];
      if (next === undefined) continue;
      let node = pair[locale] as unknown as Record<string, unknown>;
      for (const key of field.path.slice(0, -1))
        node = node[key] as Record<string, unknown>;
      node[field.path.at(-1)!] = next;
    }
  }
  return pair;
}

const guideChange = z
  .object({
    id: z.string(),
    locale: z.enum(['fa', 'en']),
    previous: z.string().max(20000).nullable(),
    value: z.string().max(20000).nullable(),
  })
  .refine(({ id, locale, value }) => {
    const field = registry.get(id);
    if (!field?.languages.includes(locale)) return false;
    if (value === null || value === field.defaults[locale]) return true;
    if (field.kind === 'image')
      return /^\/blog\/media\/[\da-f-]{36}$/.test(value);
    if (field.kind === 'link') {
      if (field.path.includes('sources'))
        return /^https:\/\/[^\s\\]+$/i.test(value);
      return /^(?:\/(?!\/)[^\\\s]*|https:\/\/[^\s\\]+|consultation|opportunities|services)$/.test(
        value,
      );
    }
    return (
      !['title', 'href', 'action', 'label', 'q', 'sub'].includes(field.name) ||
      !!value.trim()
    );
  }, 'Check the guide field and its value.');
export const editorChangeSchema = z.union([contentChangeSchema, guideChange]);
export const editorChangesSchema = z
  .array(editorChangeSchema)
  .min(1)
  .max(editorFields.length * 2);
