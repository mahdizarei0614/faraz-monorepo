import { getOpportunities } from '@faraz/api-client';
import Link from 'next/link';
import { connection } from 'next/server';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminBlogApi } from '@/features/posts/blog-api';
import { OpportunityManager } from '@/features/opportunities/opportunity-manager';
export const metadata = { title: 'Opportunities' };
export default async function Page() {
  await connection();
  const entries = await getOpportunities(adminBlogApi(), true).catch(
    () => null,
  );
  return (
    <>
      <header className="opportunities-heading">
        <div>
          <p className="opportunities-eyebrow">CONTENT MANAGEMENT</p>
          <h1>Opportunities</h1>
          <p>
            Manage academic and work listings, from first draft to applications
            closed.
          </p>
        </div>
        <Button asChild>
          <Link href="/opportunities/new">
            <Plus size={17} aria-hidden="true" />
            New opportunity
          </Link>
        </Button>
      </header>
      <OpportunityManager entries={entries} />
    </>
  );
}
