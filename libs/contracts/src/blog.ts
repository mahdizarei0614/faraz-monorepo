import { z } from 'zod';

export const BLOG_ROUTE = 'blog';
export const BLOG_ADMIN_ROUTE = 'blog/admin';
export const BLOG_CAROUSEL_LIMIT = 9;
export const BLOG_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const BLOG_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export const blogImageIdSchema = z.uuid();
export const blogSlugSchema = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const blogImageSchema = z.object({
  id: blogImageIdSchema,
  alt: z.string().trim().max(240),
});

const blockText = z.string().trim().max(12000);

export const blogBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string().trim().max(200),
  }),
  z.object({ type: z.literal('text'), text: blockText }),
  z.object({
    type: z.literal('image'),
    image: blogImageSchema.nullable(),
    caption: z.string().trim().max(320),
  }),
  z.object({
    type: z.literal('split'),
    side: z.enum(['left', 'right']),
    image: blogImageSchema.nullable(),
    text: blockText,
  }),
  z.object({
    type: z.literal('list'),
    style: z.enum(['bullet', 'numbered']),
    text: blockText,
  }),
  z.object({
    type: z.literal('quote'),
    text: blockText,
    credit: z.string().trim().max(160),
  }),
  z.object({ type: z.literal('divider') }),
]);

const translatedSummary = z
  .object({
    title: z.string().max(160),
    description: z.string().max(450),
    category: z.string().max(100),
    cover: blogImageSchema.nullable(),
  })
  .partial();
const translatedArticle = translatedSummary.extend({
  blocks: z.array(blogBlockSchema).max(60).optional(),
});
export const blogPostSummarySchema = z.object({
  id: z.uuid(),
  english: translatedSummary.optional(),
  slug: blogSlugSchema,
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(450),
  cover: blogImageSchema.nullable(),
  category: z.string().trim().max(100).default(''),
  region: z
    .enum(['', 'europe', 'north-america', 'oceania', 'gulf', 'asia'])
    .default(''),
  reviewedAt: z.iso.date().nullable().default(null),
  status: z.enum(['draft', 'published']),
  publishedAt: z.iso.datetime().nullable(),
  updatedAt: z.iso.datetime(),
  revision: z.number().int().positive(),
});

export const blogPostSchema = blogPostSummarySchema.extend({
  english: translatedArticle.optional(),
  blocks: z.array(blogBlockSchema).max(60),
});

export const blogPostInputSchema = blogPostSchema
  .pick({
    title: true,
    slug: true,
    description: true,
    cover: true,
    category: true,
    region: true,
    reviewedAt: true,
    status: true,
    blocks: true,
    english: true,
  })
  .extend({ slug: blogSlugSchema.or(z.literal('')) })
  .superRefine((post, context) => {
    if (post.status === 'draft') return;
    if (!post.description) {
      context.addIssue({
        code: 'custom',
        path: ['description'],
        message: 'Add a description before publishing.',
      });
    }
    if (
      !post.blocks.some(
        (block) =>
          block.type !== 'heading' &&
          block.type !== 'divider' &&
          (('text' in block && block.text) ||
            ('image' in block && block.image)),
      )
    ) {
      context.addIssue({
        code: 'custom',
        path: ['blocks'],
        message: 'Add article content before publishing.',
      });
    }
  });

export const blogRevisionSchema = z.number().int().positive();
export type BlogImage = z.infer<typeof blogImageSchema>;
export type BlogBlock = z.infer<typeof blogBlockSchema>;
export type BlogPost = z.infer<typeof blogPostSchema>;
export type BlogPostSummary = z.infer<typeof blogPostSummarySchema>;
export type BlogPostInput = z.infer<typeof blogPostInputSchema>;

export function blogImagePath(id: string) {
  return `/blog/media/${id}`;
}

export function makeBlogSlug(title: string) {
  return title
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 100)
    .replace(/^-+|-+$/g, '');
}

export function localizedPost<T extends BlogPostSummary>(
  post: T,
  locale: 'fa' | 'en',
): T {
  if (locale === 'fa' || !post.english) return post;
  const en = post.english;
  const translated =
    'blocks' in post
      ? (post as unknown as BlogPost).english?.blocks
      : undefined;
  return {
    ...post,
    title: en.title || post.title,
    description: en.description || post.description,
    category: en.category || post.category,
    cover: en.cover ?? post.cover,
    ...(translated?.length ? { blocks: translated } : {}),
  };
}
