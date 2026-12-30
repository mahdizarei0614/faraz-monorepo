'use server';

import {
  importKnowledge,
  BlogApiError,
  deleteBlogPost,
  saveBlogPost,
} from '@faraz/api-client';
import {
  blogPostInputSchema,
  blogRevisionSchema,
  type BlogPostInput,
} from '@faraz/contracts';
import { revalidatePath } from 'next/cache';
import { adminBlogApi } from './blog-api';

export async function savePost(
  input: BlogPostInput,
  existing?: { id: string; revision: number },
) {
  const result = blogPostInputSchema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const error =
      issue?.path[0] === 'title'
        ? 'Add a title of up to 160 characters.'
        : issue?.path[0] === 'slug'
          ? 'Use lowercase letters, numbers and hyphens for the URL slug.'
          : (issue?.message ?? 'Check the post fields.');
    return { error };
  }
  try {
    const post = await saveBlogPost(adminBlogApi(), result.data, existing);
    revalidatePath('/posts');
    return { post };
  } catch (error) {
    return {
      error:
        error instanceof BlogApiError
          ? error.message
          : 'Could not save the post. Try again.',
    };
  }
}

export async function removePost(id: string, revision: number) {
  if (!blogRevisionSchema.safeParse(revision).success)
    return { error: 'Reload the post before deleting it.' };
  try {
    await deleteBlogPost(adminBlogApi(), id, revision);
    revalidatePath('/posts');
    return { removed: true };
  } catch (error) {
    return {
      error:
        error instanceof BlogApiError
          ? error.message
          : 'Could not delete the post. Try again.',
    };
  }
}

export async function uploadKnowledge(
  source: string,
  start: string,
  daily: number,
) {
  try {
    const result = await importKnowledge(adminBlogApi(), {
      source,
      start,
      daily,
    });
    revalidatePath('/posts');
    return result;
  } catch (error) {
    return {
      error: error instanceof BlogApiError ? error.message : 'Import failed.',
    };
  }
}
