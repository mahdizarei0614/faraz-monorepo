'use client';
import { useAdminLocale } from '@/features/i18n/admin-locale';

import {
  blogImagePath,
  makeBlogSlug,
  knowledgeTopics,
  newEditorial,
  type BlogBlock,
  type BlogPost,
  type BlogPostInput,
} from '@faraz/contracts';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PublicationFields } from './publication-fields';
import { removePost, savePost } from './actions';
import { Field, fieldClass, ImageField } from './editor-fields';
import {
  BlockFields,
  blockTool,
  blockTools,
  PreviewBlock,
} from './post-blocks';

type Entry = { key: string; block: BlogBlock };
type PostDetails = Omit<BlogPostInput, 'blocks' | 'status' | 'english'>;

function detailsFor(post?: BlogPost): PostDetails {
  return {
    title: post?.title ?? '',
    description: post?.description ?? '',
    slug: post?.slug ?? '',
    cover: post?.cover ?? null,
    category: post?.category ?? '',
    region: post?.region ?? '',
    reviewedAt: post?.reviewedAt ?? null,
    editorial: post?.editorial ?? {
      ...newEditorial(),
      englishPublished: !!post?.english?.title && !!post.english.blocks?.length,
    },
  };
}

export function PostEditor({ initial }: { initial?: BlogPost }) {
  const { t, locale, content } = useAdminLocale();
  const router = useRouter();
  const [record, setRecord] = useState(initial);
  const [base, setBase] = useState(() => detailsFor(initial));
  const [baseBlocks, setBaseBlocks] = useState<Entry[]>(
    () =>
      initial?.blocks.map((block, index) => ({ key: String(index), block })) ??
      [],
  );
  const [language, setLanguage] = useState<'fa' | 'en'>('fa');
  function englishDetails(post?: BlogPost) {
    return {
      title: post?.english?.title ?? '',
      kind: post?.english?.kind ?? '',
      author: post?.english?.author ?? '',
      analysis: post?.english?.analysis ?? '',
      seoTitle: post?.english?.seoTitle ?? '',
      meta: post?.english?.meta ?? '',
      description: post?.english?.description ?? '',
      category: post?.english?.category ?? '',
      cover: post?.english?.cover ?? null,
    };
  }
  const [english, setEnglish] = useState(() => englishDetails(initial));
  const [englishBlocks, setEnglishBlocks] = useState<Entry[]>(
    () =>
      initial?.english?.blocks?.map((block, index) => ({
        key: String(index),
        block,
      })) ?? [],
  );
  const details = language === 'fa' ? base : { ...base, ...english };
  const blocks = language === 'fa' ? baseBlocks : englishBlocks;
  const setBlocks = language === 'fa' ? setBaseBlocks : setEnglishBlocks;
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    text: string;
    failed?: boolean;
  } | null>(null);
  const removeDialog = useRef<HTMLDialogElement>(null);
  const published = record?.status === 'published';
  const slug = base.slug || makeBlogSlug(base.title);
  const busy = pending || uploads > 0;

  useEffect(() => {
    if (!dirty) return;
    function confirmExit(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', confirmExit);
    return () => window.removeEventListener('beforeunload', confirmExit);
  }, [dirty]);

  function changeDetails(next: Partial<PostDetails>) {
    if (
      language === 'en' &&
      ('title' in next ||
        'category' in next ||
        'description' in next ||
        'cover' in next)
    )
      setEnglish((current) => ({ ...current, ...next }));
    else setBase((current) => ({ ...current, ...next }));
    setDirty(true);
    setMessage(null);
  }

  function patchBlock(key: string, block: BlogBlock) {
    setBlocks((current) =>
      current.map((entry) => (entry.key === key ? { key, block } : entry)),
    );
    setDirty(true);
    setMessage(null);
  }

  function append(block: BlogBlock) {
    const key = crypto.randomUUID();
    setBlocks((current) => [...current, { key, block }]);
    setDirty(true);
    setMessage(null);
    setPreview(false);
    requestAnimationFrame(() => {
      const added = document.getElementById(`post-block-${key}`);
      added?.scrollIntoView({ block: 'nearest' });
      added
        ?.querySelector<HTMLElement>(
          'input:not([type="file"]), textarea, select',
        )
        ?.focus({ preventScroll: true });
    });
  }

  function move(index: number, direction: number) {
    setBlocks((current) => {
      const next = [...current];
      const from = next[index];
      const to = next[index + direction];
      if (from && to) {
        next[index] = to;
        next[index + direction] = from;
      }
      return next;
    });
    setDirty(true);
    setMessage(null);
  }

  function remove(key: string) {
    setBlocks((current) => current.filter((entry) => entry.key !== key));
    setDirty(true);
    setMessage(null);
  }

  const changeUploads = (delta: number) =>
    setUploads((current) => current + delta);

  function save(status: BlogPostInput['status']) {
    setMessage(null);
    const input = {
      ...base,
      status,
      blocks: baseBlocks.map((entry) => entry.block),
      english: {
        ...english,
        blocks: englishBlocks.map((entry) => entry.block),
      },
    };
    startTransition(async () => {
      try {
        const result = await savePost(
          input,
          record && { id: record.id, revision: record.revision },
        );
        if (result.error || !result.post) {
          setMessage({
            text: result.error ?? t('Could not save this post.'),
            failed: true,
          });
          return;
        }
        setRecord(result.post);
        setBase(detailsFor(result.post));
        setEnglish(englishDetails(result.post));
        setDirty(false);
        setMessage({
          text:
            status === 'archived'
              ? t('Archived')
              : status === 'draft'
                ? t('Draft saved')
                : t('Post published'),
        });
        if (!record)
          router.replace(`/posts/${result.post.id}`, { scroll: false });
      } catch {
        setMessage({
          text: t('Could not save this post. Try again.'),
          failed: true,
        });
      }
    });
  }

  function deletePost() {
    if (!record) return;
    startTransition(async () => {
      try {
        const result = await removePost(record.id, record.revision);
        removeDialog.current?.close();
        if (result.error) {
          setMessage({ text: result.error, failed: true });
          return;
        }
        setDirty(false);
        router.replace('/posts');
      } catch {
        removeDialog.current?.close();
        setMessage({
          text: t('Could not delete this post. Try again.'),
          failed: true,
        });
      }
    });
  }

  return (
    <>
      <Link
        href="/posts"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        onClick={(event) => {
          if (dirty && !window.confirm(t('Discard unsaved changes?')))
            event.preventDefault();
        }}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t('All posts')}
      </Link>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <div>
          <div className="mb-2 flex items-center gap-2.5">
            <Badge
              className={
                published
                  ? 'bg-[#e3f3e7] text-[#245b3e]'
                  : 'bg-[#f1eadb] text-[#72581c]'
              }
            >
              {published
                ? t('Published')
                : record?.status === 'archived'
                  ? t('Archived')
                  : t('Draft')}
            </Badge>
            {dirty && (
              <span className="text-xs text-muted-foreground">
                {t('Unsaved changes')}
              </span>
            )}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {initial ? t('Edit post') : t('New post')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            type="button"
            aria-pressed={preview}
            disabled={busy}
            onClick={() => setPreview((value) => !value)}
          >
            {preview ? <Pencil /> : <Eye />}
            {preview ? t('Edit') : t('Preview')}
          </Button>
          <Button
            variant="outline"
            type="button"
            disabled={busy}
            onClick={() => save('draft')}
          >
            {published ? t('Unpublish') : t('Save draft')}
          </Button>
          <Button
            type="button"
            disabled={busy}
            onClick={() => save('published')}
          >
            {pending ? <LoaderCircle className="animate-spin" /> : <Check />}
            {published ? t('Save changes') : t('Publish post')}
          </Button>
        </div>
      </header>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
        <span>{t('Article language')}</span>
        {(['fa', 'en'] as const).map((lang) => (
          <Button
            type="button"
            size="sm"
            key={lang}
            disabled={busy}
            aria-pressed={lang === language}
            variant={lang === language ? 'default' : 'outline'}
            onClick={() => setLanguage(lang)}
          >
            {t(lang === 'fa' ? 'Persian' : 'English')}
          </Button>
        ))}
      </div>
      {message && (
        <p
          role={message.failed ? 'alert' : 'status'}
          className={`mb-5 rounded-lg border px-4 py-3 text-sm font-medium ${message.failed ? 'border-destructive/25 bg-red-50 text-destructive' : 'border-primary/20 bg-[#e5f3e9] text-primary'}`}
        >
          {t(message.text)}
        </p>
      )}
      <fieldset
        disabled={busy}
        className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_258px]"
      >
        <div className="grid min-w-0 gap-4">
          {preview ? (
            <Card className="gap-5 p-5 break-words sm:p-8">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight">
                  {details.title || t('Untitled post')}
                </h2>
                {details.description && (
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {details.description}
                  </p>
                )}
              </div>
              {details.cover && (
                <Image
                  src={blogImagePath(details.cover.id)}
                  alt={details.cover.alt}
                  width={850}
                  height={480}
                  unoptimized
                  className="aspect-video w-full rounded-lg object-cover"
                />
              )}
              <p>
                {[
                  details.category,
                  language === 'en' ? english.kind : base.editorial?.kind,
                  language === 'en' ? english.author : base.editorial?.author,
                  base.editorial?.eventDate,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {blocks.map(({ key, block }) => (
                <PreviewBlock key={key} block={block} />
              ))}
              <p className="whitespace-pre-line">
                {language === 'en'
                  ? english.analysis
                  : base.editorial?.analysis}
              </p>
              {base.editorial?.sources.map((s, i) => (
                <p key={i}>
                  {s.title} · <bdi>{s.url}</bdi>
                </p>
              ))}
            </Card>
          ) : (
            <>
              <Card className="gap-4 p-5 sm:p-7">
                <Field label={t('Title')}>
                  <input
                    className={`${fieldClass} text-xl font-semibold tracking-tight`}
                    value={details.title}
                    placeholder={t('Give your post a title')}
                    maxLength={160}
                    onChange={(event) =>
                      changeDetails({ title: event.target.value })
                    }
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <datalist id="topics">
                    {(language === 'fa'
                      ? knowledgeTopics
                      : [
                          'Immigration law',
                          'Visas and residence',
                          'Education and research',
                          'Employment',
                          'Laboratory sciences',
                          'Professional recognition',
                          'Finance',
                          'Cost of living',
                          'Healthcare',
                          'Language',
                          'Settlement',
                          'Family',
                        ]
                    ).map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </datalist>
                  <Field label={t('Category')}>
                    <input
                      className={fieldClass}
                      list="topics"
                      value={details.category}
                      maxLength={100}
                      dir="auto"
                      placeholder={
                        locale === 'fa' ? 'راهنمای تخصصی' : 'Specialist guide'
                      }
                      onChange={(e) =>
                        changeDetails({ category: e.target.value })
                      }
                    />
                  </Field>
                  <Field label={t('Region')}>
                    <select
                      className={fieldClass}
                      disabled={!!base.editorial?.countries.length}
                      value={details.region}
                      onChange={(e) =>
                        changeDetails({
                          region: e.target.value as PostDetails['region'],
                        })
                      }
                    >
                      <option value=""> {t('General / عمومی')} </option>
                      {content.regions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {region.title}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t('Last reviewed (optional)')}>
                    <input
                      className={fieldClass}
                      type="date"
                      value={details.reviewedAt ?? ''}
                      onChange={(e) =>
                        changeDetails({ reviewedAt: e.target.value || null })
                      }
                    />
                  </Field>
                </div>
                <Field label={t('Description')}>
                  <textarea
                    className={fieldClass}
                    value={details.description}
                    rows={3}
                    maxLength={450}
                    placeholder={t('A short summary for the blog card')}
                    onChange={(event) =>
                      changeDetails({ description: event.target.value })
                    }
                  />
                </Field>
              </Card>
              <PublicationFields
                value={base.editorial!}
                change={(patch) =>
                  changeDetails({
                    editorial: { ...base.editorial!, ...patch },
                    ...(patch.countries?.length ? { region: '' } : {}),
                  })
                }
                translation={language === 'en' ? english : undefined}
                changeTranslation={(patch) => {
                  setEnglish((old) => ({ ...old, ...patch }));
                  setDirty(true);
                  setMessage(null);
                }}
              />
              <div className="flex items-center justify-between px-0.5 pt-1">
                <h2 className="text-lg font-semibold tracking-tight">
                  {t('Article content')}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {blocks.length}{' '}
                  {blocks.length === 1 ? t('block') : t('blocks')}
                </span>
              </div>
              {!blocks.length && (
                <Card className="items-center gap-2 border-dashed px-5 py-7 text-center shadow-none">
                  <FileText
                    className="size-6 text-primary"
                    aria-hidden="true"
                  />
                  <p className="font-medium">{t('Start writing your post')}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => append({ type: 'text', text: '' })}
                  >
                    <Plus /> {t('Add text')}{' '}
                  </Button>
                </Card>
              )}
              {blocks.map(({ key, block }, index) => {
                const { Icon, label } = blockTool(block);
                return (
                  <Card
                    id={`post-block-${key}`}
                    key={key}
                    className="gap-0 overflow-hidden py-0"
                  >
                    <div className="flex items-center justify-between gap-2 border-b bg-secondary/60 px-4 py-2">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <Icon
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />{' '}
                        {t(label)}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${t('Move block up')} · ${index + 1}`}
                          disabled={!index}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${t('Move block down')} · ${index + 1}`}
                          disabled={index === blocks.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${t('Remove block')} · ${index + 1}`}
                          onClick={() => remove(key)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <div className="p-4 sm:p-5">
                      <BlockFields
                        block={block}
                        onChange={(next) => patchBlock(key, next)}
                        onBusy={changeUploads}
                      />
                    </div>
                  </Card>
                );
              })}
            </>
          )}
        </div>
        <aside className="grid gap-4 lg:sticky lg:top-5">
          <Card className="gap-3 p-4">
            <h2 className="text-sm font-semibold"> {t('Add a block')} </h2>
            <div className="grid grid-cols-2 gap-2">
              {blockTools.map(({ label, Icon, create }) => (
                <Button
                  key={label}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 justify-start bg-white px-2.5"
                  disabled={blocks.length >= 60}
                  onClick={() => append(create())}
                >
                  <Icon className="text-primary" />
                  {t(label)}
                </Button>
              ))}
            </div>
          </Card>
          <Card className="gap-3 p-4">
            <h2 className="text-sm font-semibold"> {t('Cover image')} </h2>
            <ImageField
              image={details.cover}
              onChange={(cover) => changeDetails({ cover })}
              onBusy={changeUploads}
              label={t('Cover image')}
            />
          </Card>
          <Card className="gap-3 p-4">
            <Field label={t('URL slug')}>
              <input
                className={fieldClass}
                value={details.slug}
                placeholder={slug || t('Generated from title')}
                maxLength={100}
                disabled={Boolean(record?.publishedAt)}
                onChange={(event) =>
                  changeDetails({ slug: event.target.value })
                }
              />
            </Field>
            {slug && (
              <p className="text-xs break-all text-muted-foreground">
                /blog/{slug}
              </p>
            )}
          </Card>
          {record && record.status !== 'archived' && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => save('archived')}
            >
              {t('Archive')}
            </Button>
          )}
          {record && (
            <Button
              type="button"
              variant="ghost"
              className="justify-start text-destructive"
              disabled={busy}
              onClick={() => removeDialog.current?.showModal()}
            >
              <Trash2 /> {t('Delete post')}{' '}
            </Button>
          )}
        </aside>
      </fieldset>
      <dialog
        ref={removeDialog}
        className="m-auto w-[min(420px,calc(100%-32px))] rounded-xl border bg-white p-6 text-foreground shadow-xl backdrop:bg-[#12291f]/50"
      >
        <h2 className="text-lg font-semibold"> {t('Delete this post?')} </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {' '}
          {t('“')} {record?.title}{' '}
          {t('” will be removed from the blog and admin.')}{' '}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => removeDialog.current?.close()}
          >
            {t('Cancel')}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={deletePost}
          >
            {t('Delete post')}
          </Button>
        </div>
      </dialog>
    </>
  );
}
