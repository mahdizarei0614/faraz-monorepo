import { websiteContent } from '@faraz/contracts';
import {
  adminWebsiteValues,
  readAdminLocale,
} from '@/features/i18n/admin-locale.server';
import { CsvUpload } from '@/components/csv-upload';
import { fieldClass } from '@/features/posts/editor-fields';
import { getAdminPosts } from '@faraz/api-client';
import { ArrowUpRight, FileText, Plus } from 'lucide-react';
import Link from 'next/link';
import { connection } from 'next/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { adminBlogApi } from '@/features/posts/blog-api';

export async function generateMetadata() {
  const { t } = await readAdminLocale();
  return { title: t('Knowledge Hub') };
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const get = (k: string) => (typeof params[k] === 'string' ? params[k]! : '');
  const { t, locale } = await readAdminLocale();
  const content = websiteContent(locale, await adminWebsiteValues());
  await connection();
  const all = await getAdminPosts(adminBlogApi()).catch(() => null);
  const now = new Date().toISOString();
  const fa = locale === 'fa';
  const status = (post: { status: string; publishedAt: string | null }) =>
    post.status === 'published' && post.publishedAt && post.publishedAt > now
      ? 'scheduled'
      : post.status;
  const statuses = {
    published: t('Published'),
    draft: t('Draft'),
    scheduled: t('Scheduled'),
    archived: t('Archived'),
  };
  const posts = all?.filter(
    (p) =>
      (!get('q') ||
        [p.title, p.slug, p.description, p.english?.title, p.editorial?.author]
          .join(' ')
          .toLowerCase()
          .includes(get('q').toLowerCase())) &&
      (!get('country') || p.editorial?.countries.includes(get('country'))) &&
      (!get('topic') || p.category === get('topic')) &&
      (!get('date') || p.publishedAt?.startsWith(get('date'))) &&
      (!get('status') || status(p) === get('status')),
  );
  const published =
    posts?.filter((post) => status(post) === 'published').length ?? 0;

  return (
    <>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">
            {t('Knowledge Hub')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {posts
              ? `${published.toLocaleString(locale)} ${t('published')} · ${posts.length.toLocaleString(locale)} ${fa ? 'مطلب' : 'total'}`
              : t('Manage the public blog.')}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/posts/new">
            <Plus /> {t('New post')}{' '}
          </Link>
        </Button>
      </header>
      <CsvUpload mode="knowledge" />
      <form className="mb-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <input
          className={fieldClass}
          type="search"
          name="q"
          placeholder={fa ? 'جست‌وجوی مطالب' : 'Search posts'}
          defaultValue={get('q')}
        />
        <select
          name="country"
          aria-label={fa ? 'کشور' : 'Country'}
          defaultValue={get('country')}
          className={fieldClass}
        >
          <option value="">{fa ? 'همه کشورها' : 'All countries'}</option>
          {content.countries
            .filter((c) => c.slug !== 'saudi-arabia')
            .map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
        </select>
        <select
          name="topic"
          aria-label={fa ? 'موضوع' : 'Topic'}
          defaultValue={get('topic')}
          className={fieldClass}
        >
          <option value="">{fa ? 'همه موضوعات' : 'All topics'}</option>
          {[...new Set(all?.map((p) => p.category).filter(Boolean))].map(
            (k) => (
              <option key={k}>{k}</option>
            ),
          )}
        </select>
        <select
          name="status"
          aria-label={t('Status')}
          defaultValue={get('status')}
          className={fieldClass}
        >
          <option value="">{t('Status')}</option>
          {Object.entries(statuses).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <input
          name="date"
          type="date"
          defaultValue={get('date')}
          aria-label={fa ? 'تاریخ انتشار' : 'Publication date'}
          className={fieldClass}
        />
        <div className="flex items-center gap-2">
          <Button type="submit">{fa ? 'فیلتر' : 'Filter'}</Button>
          <Link href="/posts">{fa ? 'پاک کردن' : 'Clear'}</Link>
        </div>
      </form>
      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid grid-cols-[minmax(0,1fr)_90px_40px] gap-2 border-b bg-secondary/55 px-4 py-3 text-xs font-medium text-muted-foreground sm:grid-cols-[minmax(0,1fr)_104px_130px_40px] sm:px-6">
          <span> {t('Post')} </span>
          <span> {t('Status')} </span>
          <span className="hidden sm:block"> {t('Last updated')} </span>
          <span className="sr-only"> {t('Edit')} </span>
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
                  {post.editorial?.caseStudy
                    ? fa
                      ? 'پرونده منتخب'
                      : 'Case study'
                    : '/blog/' + post.slug}{' '}
                  · {fa ? 'مدیر محتوا' : 'Content admin'}{' '}
                  {status(post) === 'scheduled' &&
                    post.publishedAt &&
                    new Date(post.publishedAt).toLocaleString(locale, {
                      timeZone: 'UTC',
                    })}{' '}
                  {status(post) === 'scheduled' && 'UTC'}
                </p>
              </div>
              <Badge
                className={
                  post.status === 'published'
                    ? 'w-fit bg-[#e3f3e7] text-[#245b3e]'
                    : 'w-fit bg-[#f1eadb] text-[#72581c]'
                }
              >
                {statuses[status(post) as keyof typeof statuses]}
              </Badge>
              <time
                className="hidden text-sm text-muted-foreground sm:block"
                dateTime={post.updatedAt}
              >
                {new Intl.DateTimeFormat(locale, {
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
              {posts ? t('No posts yet') : t('Could not load posts')}
            </p>
            <p className="text-sm text-muted-foreground">
              {posts
                ? t('Create a post to start the blog.')
                : t('Refresh to try again.')}
            </p>
          </div>
        )}
      </Card>
    </>
  );
}
