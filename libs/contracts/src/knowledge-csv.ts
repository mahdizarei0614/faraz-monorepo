import { z } from 'zod';
import { readCsv } from './csv';
import {
  blogPostInputSchema,
  newEditorial,
  blogPostSummarySchema,
} from './blog';
import { siteContent } from './catalog';

export const knowledgeHeader =
  'Slug,Title,Summary,Body,Countries,Topic,Type,Author,SourceTitle,SourceURL,EventDate,Featured,TitleEN,SummaryEN,BodyEN,TopicEN,TypeEN,AuthorEN';
export const knowledgeBatchSchema = z.object({
  source: z.string().min(1).max(800000),
  start: z.iso.datetime(),
  daily: z.number().int().min(1).max(100),
});
export type KnowledgeBatch = z.infer<typeof knowledgeBatchSchema>;
export const feedSchema = z.object({
  items: z.array(blogPostSummarySchema),
  featured: blogPostSummarySchema.nullable(),
  more: z.boolean(),
  topics: z.array(z.object({ id: z.string(), label: z.string() })),
});
export type KnowledgeFeed = z.infer<typeof feedSchema>;
export const feedQuerySchema = z.object({
  locale: z.enum(['fa', 'en']),
  region: z.string().max(60).default(''),
  country: z.string().max(80).default(''),
  q: z.string().max(120).default(''),
  topic: z.string().max(100).default(''),
  page: z.coerce.number().int().positive().max(10000).default(1),
});
export type FeedQuery = z.infer<typeof feedQuerySchema>;
export function parseKnowledge(source: string) {
  const rows = readCsv(source);
  const names = Object.keys(rows[0]!);
  const columns = knowledgeHeader.split(',');
  if (
    rows.length > 500 ||
    columns.slice(0, 8).some((key) => !names.includes(key)) ||
    names.some((key) => !columns.includes(key))
  )
    throw new Error(
      'Use the Knowledge Hub template with at most 500 articles.',
    );
  const seen = new Set<string>();
  return rows.map((row, i) => {
    const problem = (field: string) =>
      new Error('Row ' + (i + 2) + ' · ' + field);
    if (!row.Slug || seen.has(row.Slug)) throw problem('Slug');
    seen.add(row.Slug);
    if (row.Featured && !/^[01]$/.test(row.Featured)) throw problem('Featured');
    const countries = (row.Countries || '')
      .split('|')
      .map((x) => x.trim())
      .filter(Boolean)
      .map(
        (name) =>
          siteContent.countries.find((c) =>
            [c.code, c.slug, c.title].some((v) => name === v),
          )?.slug ?? name,
      );
    const englishPublished = !!(row.TitleEN || row.SummaryEN || row.BodyEN);
    const result = blogPostInputSchema.safeParse({
      slug: row.Slug,
      title: row.Title,
      description: row.Summary,
      cover: null,
      status: 'published',
      category: row.Topic,
      blocks: [{ type: 'text', text: row.Body }],
      editorial: {
        ...newEditorial(),
        countries: [...new Set(countries)],
        kind: row.Type,
        author: row.Author,
        featured: row.Featured === '1',
        eventDate: row.EventDate || null,
        englishPublished,
        sources:
          row.SourceTitle || row.SourceURL
            ? [{ title: row.SourceTitle, url: row.SourceURL }]
            : [],
      },
      english: englishPublished
        ? {
            title: row.TitleEN,
            description: row.SummaryEN,
            category: row.TopicEN,
            kind: row.TypeEN,
            author: row.AuthorEN,
            blocks: [{ type: 'text', text: row.BodyEN }],
          }
        : undefined,
    });
    if (!result.success)
      throw problem(
        result.error.issues[0]?.path.join('.') ||
          result.error.issues[0]!.message,
      );
    return result.data;
  });
}
