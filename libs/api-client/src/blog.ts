import {
  API_PREFIX,
  API_VERSION,
  BLOG_ROUTE,
  BLOG_ADMIN_ROUTE,
  blogImageIdSchema,
  feedSchema,
  type FeedQuery,
  type KnowledgeBatch,
  blogPostSchema,
  blogPostSummarySchema,
  type BlogPostInput,
} from '@faraz/contracts';
import { z } from 'zod';

export type BlogApi = { baseUrl: string; password?: string };

export function request(
  api: BlogApi,
  route: string,
  options: RequestInit = {},
) {
  const headers = new Headers(options.headers);
  if (api.password) headers.set('Authorization', `Bearer ${api.password}`);
  return fetch(
    new URL(`/${API_PREFIX}/v${API_VERSION}/${route}`, api.baseUrl),
    {
      ...options,
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(7000),
    },
  );
}

export class BlogApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'BlogApiError';
  }
}

export async function readJson<T>(response: Response, schema: z.ZodType<T>) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new BlogApiError(
      response.status,
      typeof error?.message === 'string'
        ? error.message
        : 'The blog request failed.',
    );
  }
  return schema.parse(await response.json());
}

export async function getPublishedPosts(api: BlogApi, limit?: number) {
  return readJson(
    await request(api, `${BLOG_ROUTE}/posts${limit ? `?limit=${limit}` : ''}`),
    z.array(blogPostSummarySchema),
  );
}

export async function getRelatedPosts(api: BlogApi, slug: string) {
  return readJson(
    await request(
      api,
      BLOG_ROUTE + '/posts/' + encodeURIComponent(slug) + '/related',
    ),
    z.array(blogPostSummarySchema),
  );
}
export async function getPublishedPost(api: BlogApi, slug: string) {
  const response = await request(
    api,
    `${BLOG_ROUTE}/posts/${encodeURIComponent(slug)}`,
  );
  return response.status === 404 ? null : readJson(response, blogPostSchema);
}

export async function getAdminPosts(api: BlogApi) {
  return readJson(
    await request(api, `${BLOG_ADMIN_ROUTE}/posts`),
    z.array(blogPostSummarySchema),
  );
}

export async function getAdminPost(api: BlogApi, id: string) {
  const response = await request(
    api,
    `${BLOG_ADMIN_ROUTE}/posts/${encodeURIComponent(id)}`,
  );
  return response.status === 404 ? null : readJson(response, blogPostSchema);
}

export async function saveBlogPost(
  api: BlogApi,
  post: BlogPostInput,
  existing?: { id: string; revision: number },
) {
  const response = await request(
    api,
    `${BLOG_ADMIN_ROUTE}/posts${existing ? `/${encodeURIComponent(existing.id)}` : ''}`,
    {
      method: existing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        existing ? { ...post, revision: existing.revision } : post,
      ),
    },
  );
  return readJson(response, blogPostSchema);
}

export async function deleteBlogPost(
  api: BlogApi,
  id: string,
  revision: number,
) {
  const response = await request(
    api,
    `${BLOG_ADMIN_ROUTE}/posts/${encodeURIComponent(id)}?revision=${revision}`,
    { method: 'DELETE' },
  );
  if (!response.ok) await readJson(response, z.never());
}

export async function uploadBlogImage(api: BlogApi, data: FormData) {
  const response = await request(api, `${BLOG_ADMIN_ROUTE}/images`, {
    method: 'POST',
    body: data,
  });
  return readJson(response, z.object({ id: blogImageIdSchema }));
}

export async function proxyBlogImage(api: BlogApi, id: string) {
  if (!blogImageIdSchema.safeParse(id).success)
    return new Response(null, { status: 404 });
  try {
    const response = await request(api, `${BLOG_ROUTE}/media/${id}`);
    if (!response.ok) {
      await response.body?.cancel();
      return new Response(null, {
        status: response.status === 404 ? 404 : 502,
      });
    }
    return new Response(response.body, {
      headers: {
        'Content-Type':
          response.headers.get('Content-Type') ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}

export async function getKnowledgeFeed(api: BlogApi, query: FeedQuery) {
  const params = new URLSearchParams({ ...query, page: String(query.page) });
  return readJson(
    await request(api, BLOG_ROUTE + '/feed?' + params),
    feedSchema,
  );
}
export async function getCases(api: BlogApi) {
  return readJson(
    await request(api, BLOG_ROUTE + '/cases'),
    z.array(blogPostSummarySchema),
  );
}
export async function importKnowledge(api: BlogApi, batch: KnowledgeBatch) {
  return readJson(
    await request(api, BLOG_ADMIN_ROUTE + '/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(batch),
    }),
    z.object({ count: z.number() }),
  );
}
