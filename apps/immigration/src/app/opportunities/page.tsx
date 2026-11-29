import { getOpportunities } from '@faraz/api-client';
import { connection } from 'next/server';
import { publicBlogApi } from '../../features/blog/blog-api';
import { OpportunitiesContent } from '../../features/site/opportunity-content';
export default async function Page() {
  await connection();
  const entries = await getOpportunities(publicBlogApi()).catch(() => null);
  return <OpportunitiesContent entries={entries} />;
}
