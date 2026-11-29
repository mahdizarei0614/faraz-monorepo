import { getOpportunity } from '@faraz/api-client';
import { notFound } from 'next/navigation';
import { publicBlogApi } from '../../../features/blog/blog-api';
import { OpportunityContent } from '../../../features/site/opportunity-content';
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const e = await getOpportunity(publicBlogApi(), (await params).id);
  if (!e) notFound();
  return <OpportunityContent entry={e} />;
}
