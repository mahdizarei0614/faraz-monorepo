'use client';
import { useAdminLocale } from '@/features/i18n/admin-locale';

import {
  BLOG_IMAGE_MAX_BYTES,
  BLOG_IMAGE_TYPES,
  blogImagePath,
  type BlogImage,
} from '@faraz/contracts';
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

export const fieldClass =
  'w-full rounded-lg border border-input bg-white px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground/75 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:opacity-70';

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function ImageField({
  image,
  onChange,
  onBusy,
  label = 'Image',
}: {
  image: BlogImage | null;
  onChange: (image: BlogImage | null) => void;
  onBusy: (delta: number) => void;
  label?: string;
}) {
  const { t } = useAdminLocale();
  const id = useId();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setError('');
    if (
      !BLOG_IMAGE_TYPES.some((type) => type === file.type) ||
      !file.size ||
      file.size > BLOG_IMAGE_MAX_BYTES
    ) {
      setError(t('Choose a JPEG, PNG or WebP image under 5 MB.'));
      return;
    }
    setBusy(true);
    onBusy(1);
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/posts/upload', {
        method: 'POST',
        body: data,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.id)
        throw new Error(result?.message || t('Could not upload this image.'));
      onChange({ id: result.id, alt: image?.alt ?? '' });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t('Could not upload this image.'),
      );
    } finally {
      setBusy(false);
      onBusy(-1);
    }
  }

  return (
    <div className="grid gap-2.5">
      {image && (
        <div className="relative aspect-[16/8] max-h-56 overflow-hidden rounded-lg border bg-secondary">
          <Image
            src={blogImagePath(image.id)}
            fill
            unoptimized
            className="object-cover"
            alt={image.alt}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          id={id}
          type="file"
          className="peer sr-only"
          accept={BLOG_IMAGE_TYPES.join(',')}
          disabled={busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void upload(file);
          }}
        />
        <label
          htmlFor={id}
          aria-disabled={busy}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 text-sm font-medium hover:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-wait"
        >
          {busy ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <ImagePlus className="size-4" />
          )}
          {busy
            ? t('Uploading…')
            : image
              ? `${t('Replace')} ${t(label)}`
              : `${t('Upload')} ${t(label)}`}
        </label>
        {image && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={busy}
            aria-label={`${t('Remove')} ${t(label)}`}
            onClick={() => onChange(null)}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      {image && (
        <Field label={t('Alt text')}>
          <input
            className={fieldClass}
            value={image.alt}
            maxLength={240}
            onChange={(event) =>
              onChange({ ...image, alt: event.target.value })
            }
            placeholder={t('Describe the image')}
          />
        </Field>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  );
}
