'use client';
import { createContext, useContext, useRef, useState } from 'react';
import { Check, Pencil, ImagePlus, Undo2 } from 'lucide-react';
import Image from 'next/image';
import {
  catalogues,
  serviceIcons,
  type ContentLocale,
  type WebsiteField,
} from '@faraz/contracts';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import { editorFields } from '@faraz/guides';
import { fieldTitle } from './editor-labels';
import headerPreview from './previews/faraz-mark.webp';
import footerPreview from './previews/faraz-emblem.webp';
import journeyPreview from './previews/faraz-journey.webp';
import emblemPreview from './previews/faraz-particle-globe.webp';

const previews: Record<string, string> = {
  '/images/faraz-mark.webp': headerPreview.src,
  '/images/faraz-emblem.webp': footerPreview.src,
  '/images/faraz-journey.webp': journeyPreview.src,
  '/images/faraz-particle-globe.png': emblemPreview.src,
};
export const fieldById = new Map(editorFields.map((f) => [f.id, f]));
export const allLanguages = ['fa', 'en'] as const;
export type FieldWorkspace = {
  lang: ContentLocale;
  value: (id: string, lang: ContentLocale) => string;
  isChanged: (id: string, lang: ContentLocale) => boolean;
  edit: (id: string, lang: ContentLocale, value: string) => void;
  upload: (id: string, lang: ContentLocale, file: File) => void;
};
export const FieldContext = createContext<FieldWorkspace | null>(null);
export function useFields() {
  const state = useContext(FieldContext);
  if (!state) throw new Error('Missing content preview');
  return state;
}
export function meaningfulTitle(field: WebsiteField, ui: ContentLocale) {
  return [field.context[ui], fieldTitle(field, ui)].filter(Boolean).join(' · ');
}

export function InlineField({
  id,
  appearance = 'body',
  caption = false,
  fallback,
}: {
  id: string;
  appearance?:
    | 'hero'
    | 'heading'
    | 'card-title'
    | 'body'
    | 'primary'
    | 'secondary'
    | 'label'
    | 'search'
    | 'image'
    | 'logo'
    | 'tag';
  caption?: boolean;
  fallback?: string;
}) {
  const { lang, value, isChanged, edit, upload } = useFields();
  const { t, locale } = useAdminLocale();
  const [editing, setEditing] = useState(false);
  const display = useRef<HTMLButtonElement>(null);
  const original = useRef('');
  const field = fieldById.get(id);
  if (!field) throw new Error('Unknown preview field: ' + id);
  const label = meaningfulTitle(field, locale),
    current = value(id, lang);
  const codeText = field.kind === 'link' || field.name === 'code';
  const options =
    field.name === 'capacity'
      ? [
          ['1', locale === 'fa' ? 'ثبت‌نام باز' : 'Open'],
          ['0', locale === 'fa' ? 'فهرست انتظار' : 'Waiting list'],
        ]
      : field.group === 'services' && field.name === 'icon'
        ? Object.entries(serviceIcons).map(([key, preset]) => [
            key,
            preset[locale],
          ])
        : field.kind === 'region'
          ? catalogues[lang].regions.map((r) => [
              r.id,
              value('regions/' + r.id + '/title', lang),
            ])
          : field.kind === 'service'
            ? catalogues[lang].services.map((s) => [
                s.slug,
                value('services/' + s.slug + '/title', lang),
              ])
            : undefined;
  const displayedValue =
    options?.find(([key]) => key === current)?.[1] ??
    (fallback !== undefined && !current.trim() ? fallback : current);
  function close(cancel = false) {
    if (cancel) edit(id, lang, original.current);
    setEditing(false);
    requestAnimationFrame(() =>
      display.current?.focus({ preventScroll: true }),
    );
  }
  return (
    <div
      className={'inline-field as-' + appearance}
      data-field={id}
      data-lang={lang}
      data-dirty={isChanged(id, lang) || undefined}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget as Node)
        )
          setEditing(false);
      }}
    >
      {caption && (
        <small className="field-caption">{fieldTitle(field, locale)}</small>
      )}
      {editing ? (
        <div
          className="inline-edit"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              close(true);
            }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              close();
            }
          }}
        >
          {field.kind === 'image' ? (
            <>
              {current && (
                <Image
                  src={previews[current] ?? current}
                  alt={label}
                  width={280}
                  height={140}
                  className="edit-image"
                  unoptimized
                />
              )}
              <label className="change-image">
                <ImagePlus size={14} />
                {t('Change image')}
                <input
                  type="file"
                  autoFocus
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label={label}
                  onChange={(e) => {
                    const item = e.target.files?.[0];
                    e.target.value = '';
                    if (item) upload(id, lang, item);
                  }}
                />
              </label>
            </>
          ) : options ? (
            <select
              autoFocus
              aria-label={label}
              value={current}
              onChange={(e) => edit(id, lang, e.target.value)}
            >
              {options.map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
          ) : field.kind === 'number' ? (
            <input
              autoFocus
              aria-label={label}
              min={0}
              max={999999}
              type="number"
              value={current}
              onChange={(e) => edit(id, lang, e.target.value)}
            />
          ) : (
            <textarea
              autoFocus
              aria-label={label}
              lang={lang}
              dir={codeText ? 'ltr' : undefined}
              placeholder={fallback}
              rows={field.name === 'fullDescription' ? 7 : 1}
              maxLength={20000}
              value={current}
              onChange={(e) => edit(id, lang, e.target.value)}
            />
          )}
          {field.kind === 'lines' && (
            <small className="field-caption">{t('One item per line')}</small>
          )}
          <div
            className="field-tools"
            lang={locale}
            dir={locale === 'fa' ? 'rtl' : 'ltr'}
          >
            <button type="button" onClick={() => close()}>
              <Check size={13} />
              {t('Done editing')}
            </button>
            {current !== field.defaults[lang] && (
              <button
                type="button"
                onClick={() => edit(id, lang, field.defaults[lang])}
              >
                <Undo2 size={12} />
                {t('Restore original')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          ref={display}
          className="field-hit"
          aria-label={t('Edit') + ' · ' + label}
          title={label}
          onClick={() => {
            original.current = current;
            setEditing(true);
          }}
        >
          {field.kind === 'image' && current ? (
            <Image
              alt={label}
              src={previews[current] ?? current}
              width={420}
              height={216}
              unoptimized
            />
          ) : (
            <span dir={codeText ? 'ltr' : undefined}>
              {displayedValue || <i>{fieldTitle(field, locale)}</i>}
            </span>
          )}
          <Pencil size={12} aria-hidden="true" className="edit-mark" />
        </button>
      )}
    </div>
  );
}
