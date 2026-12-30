import { opportunityIsCurrent } from '@faraz/contracts';
import { getOpportunities } from '@faraz/api-client';
import { connection } from 'next/server';
import { publicBlogApi } from '../features/blog/blog-api';
import { HomeContent } from './home-content';
export default async function Home() {
  await connection();
  const opportunities = await getOpportunities(publicBlogApi()).catch(
    () => null,
  );
  return (
    <HomeContent
      opportunities={
        opportunities?.filter((e) => e.featured && opportunityIsCurrent(e)) ??
        null
      }
    />
  );
}
