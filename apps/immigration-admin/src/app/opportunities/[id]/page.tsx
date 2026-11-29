import { getOpportunity } from '@faraz/api-client';
import { notFound } from 'next/navigation';
import { adminBlogApi } from '@/features/posts/blog-api';
import { OpportunityEditor } from '@/features/opportunities/opportunity-editor';
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const entry = await getOpportunity(adminBlogApi(), (await params).id, true);
  if (!entry) notFound();
  return <OpportunityEditor initial={entry} />;
}
