'use server';
import {
  BlogApiError,
  publishWebsiteValues,
  getWebsiteValues,
} from '@faraz/api-client';
import { type ContentChange, contentChangesSchema } from '@faraz/contracts';
import { adminBlogApi } from '@/features/posts/blog-api';
export async function publish(changes: ContentChange[]) {
  const parsed = contentChangesSchema.safeParse(changes);
  if (!parsed.success) return { error: 'Check the value and try again.' };
  try {
    return { values: await publishWebsiteValues(adminBlogApi(), parsed.data) };
  } catch (error) {
    if (error instanceof BlogApiError && error.status === 409)
      return {
        error:
          'Someone edited this field. Reload the latest version before publishing.',
        latest: await getWebsiteValues(adminBlogApi()).catch(() => null),
      };
    return { error: 'Could not save. Please try again.' };
  }
}
