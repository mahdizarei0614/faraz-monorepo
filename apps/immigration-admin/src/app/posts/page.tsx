import { getAdminPosts } from '@faraz/api-client';
import { ArrowUpRight, FileText, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { adminBlogApi } from '@/features/posts/blog-api';

export const metadata: Metadata = { title: 'Blog posts' };

export default async function PostsPage() {
  await connection();
  const posts = await getAdminPosts(adminBlogApi()).catch(() => null);
  const published =
    posts?.filter((post) => post.status === 'published').length ?? 0;

  return (
    <>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Blog posts</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {posts
              ? `${published} published · ${posts.length - published} drafts`
              : 'Manage the public blog.'}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/posts/new">
            <Plus /> New post
          </Link>
        </Button>
      </header>
      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid grid-cols-[minmax(0,1fr)_90px_40px] gap-2 border-b bg-secondary/55 px-4 py-3 text-xs font-medium text-muted-foreground sm:grid-cols-[minmax(0,1fr)_104px_130px_40px] sm:px-6">
          <span>Post</span>
          <span>Status</span>
          <span className="hidden sm:block">Last updated</span>
          <span className="sr-only">Edit</span>
        </div>
        {posts?.length ? (
          posts.map((post) => (
            <Link
              key={post.id}
              href={`/posts/${post.id}`}
              className="grid grid-cols-[minmax(0,1fr)_90px_40px] items-center gap-2 border-b px-4 py-4 transition last:border-b-0 hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:grid-cols-[minmax(0,1fr)_104px_130px_40px] sm:px-6"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{post.title}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  /blog/{post.slug}
                </p>
              </div>
              <Badge
                className={
                  post.status === 'published'
                    ? 'w-fit bg-[#e3f3e7] text-[#245b3e]'
                    : 'w-fit bg-[#f1eadb] text-[#72581c]'
                }
              >
                {post.status === 'published' ? 'Published' : 'Draft'}
              </Badge>
              <time
                className="hidden text-sm text-muted-foreground sm:block"
                dateTime={post.updatedAt}
              >
                {new Intl.DateTimeFormat('en', {
                  dateStyle: 'medium',
                  timeZone: 'UTC',
                }).format(new Date(post.updatedAt))}
              </time>
              <ArrowUpRight
                className="size-4 justify-self-center text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          ))
        ) : (
          <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
            <FileText className="mb-2 size-6 text-primary" aria-hidden="true" />
            <p className="font-medium">
              {posts ? 'No posts yet' : 'Could not load posts'}
            </p>
            <p className="text-sm text-muted-foreground">
              {posts
                ? 'Create a post to start the blog.'
                : 'Refresh to try again.'}
            </p>
          </div>
        )}
      </Card>
    </>
  );
}
