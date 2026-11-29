'use server';
import {
  BlogApiError,
  saveOpportunity,
  deleteOpportunity,
} from '@faraz/api-client';
import {
  opportunityInputSchema,
  type OpportunityInput,
} from '@faraz/contracts';
import { revalidatePath } from 'next/cache';
import { adminBlogApi } from '../posts/blog-api';
export async function saveEntry(
  input: OpportunityInput,
  existing?: { id: string; revision: number },
) {
  const parsed = opportunityInputSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? 'Check the fields.' };
  try {
    const entry = await saveOpportunity(adminBlogApi(), parsed.data, existing);
    revalidatePath('/opportunities');
    return { entry };
  } catch (error) {
    return {
      error:
        error instanceof BlogApiError
          ? error.message
          : 'Could not save. Please try again.',
    };
  }
}
export async function removeEntry(id: string, revision: number) {
  try {
    await deleteOpportunity(adminBlogApi(), id, revision);
    revalidatePath('/opportunities');
    return { removed: true };
  } catch (error) {
    return {
      error:
        error instanceof BlogApiError
          ? error.message
          : 'Could not delete. Please try again.',
    };
  }
}
