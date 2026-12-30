'use client';
import { useAdminLocale } from '@/features/i18n/admin-locale';

import {
  blogImagePath,
  type BlogBlock,
  type BlogImage,
} from '@faraz/contracts';
import {
  AlignLeft,
  Link2,
  Table2,
  Heading,
  Image as ImageIcon,
  List,
  Minus,
  PanelLeft,
  PanelRight,
  Quote,
} from 'lucide-react';
import Image from 'next/image';
import { fieldClass, Field, ImageField } from './editor-fields';

export const blockTools = [
  {
    label: 'Link',
    Icon: Link2,
    create: (): BlogBlock => ({ type: 'link', text: '', url: '' }),
  },
  {
    label: 'Table',
    Icon: Table2,
    create: (): BlogBlock => ({ type: 'table', text: '' }),
  },
  {
    label: 'Heading',
    Icon: Heading,
    create: (): BlogBlock => ({ type: 'heading', level: 2, text: '' }),
  },
  {
    label: 'Text',
    Icon: AlignLeft,
    create: (): BlogBlock => ({ type: 'text', text: '' }),
  },
  {
    label: 'Image',
    Icon: ImageIcon,
    create: (): BlogBlock => ({ type: 'image', image: null, caption: '' }),
  },
  {
    label: 'Image left',
    Icon: PanelLeft,
    create: (): BlogBlock => ({
      type: 'split',
      side: 'left',
      image: null,
      text: '',
    }),
  },
  {
    label: 'Image right',
    Icon: PanelRight,
    create: (): BlogBlock => ({
      type: 'split',
      side: 'right',
      image: null,
      text: '',
    }),
  },
  {
    label: 'List',
    Icon: List,
    create: (): BlogBlock => ({ type: 'list', style: 'bullet', text: '' }),
  },
  {
    label: 'Quote',
    Icon: Quote,
    create: (): BlogBlock => ({ type: 'quote', text: '', credit: '' }),
  },
  {
    label: 'Divider',
    Icon: Minus,
    create: (): BlogBlock => ({ type: 'divider' }),
  },
];

export function blockTool(block: BlogBlock) {
  return blockTools.find((tool) => {
    const template = tool.create();
    return (
      template.type === block.type &&
      (block.type !== 'split' ||
        (template.type === 'split' && template.side === block.side))
    );
  })!;
}

export function BlockFields({
  block,
  onChange,
  onBusy,
}: {
  block: BlogBlock;
  onChange: (block: BlogBlock) => void;
  onBusy: (delta: number) => void;
}) {
  const { t } = useAdminLocale();
  const paragraph = (
    label: string,
    value: string,
    change: (text: string) => void,
    placeholder?: string,
  ) => (
    <Field label={label}>
      <textarea
        className={fieldClass}
        value={value}
        maxLength={12000}
        rows={4}
        placeholder={placeholder}
        onChange={(event) => change(event.target.value)}
      />
    </Field>
  );
  switch (block.type) {
    case 'table':
      return paragraph(
        t('Separate columns with | and rows with a new line.'),
        block.text,
        (text) => onChange({ ...block, text }),
        'A | B\n1 | 2',
      );
    case 'link':
      return (
        <div className="grid gap-3">
          <Field label={t('Text')}>
            <input
              className={fieldClass}
              value={block.text}
              onChange={(e) => onChange({ ...block, text: e.target.value })}
            />
          </Field>
          <Field label="URL">
            <input
              className={fieldClass}
              dir="ltr"
              type="url"
              value={block.url}
              onChange={(e) => onChange({ ...block, url: e.target.value })}
            />
          </Field>
        </div>
      );
    case 'heading':
      return (
        <div className="grid gap-3 sm:grid-cols-[1fr_150px]">
          <Field label={t('Heading')}>
            <input
              className={fieldClass}
              value={block.text}
              maxLength={200}
              placeholder={t('Add a heading')}
              onChange={(event) =>
                onChange({ ...block, text: event.target.value })
              }
            />
          </Field>
          <Field label={t('Heading level')}>
            <select
              className={fieldClass}
              value={block.level}
              onChange={(event) =>
                onChange({
                  ...block,
                  level: event.target.value === '3' ? 3 : 2,
                })
              }
            >
              <option value={2}> {t('Section (H2)')} </option>
              <option value={3}> {t('Subheading (H3)')} </option>
            </select>
          </Field>
        </div>
      );
    case 'text':
      return paragraph(
        t('Paragraph'),
        block.text,
        (text) => onChange({ ...block, text }),
        t('Write your paragraph…'),
      );
    case 'image':
      return (
        <div className="grid gap-3">
          <ImageField
            image={block.image}
            onChange={(image) => onChange({ ...block, image })}
            onBusy={onBusy}
          />
          <Field label={t('Caption')}>
            <input
              className={fieldClass}
              maxLength={320}
              value={block.caption}
              placeholder={t('Optional caption')}
              onChange={(event) =>
                onChange({ ...block, caption: event.target.value })
              }
            />
          </Field>
        </div>
      );
    case 'split':
      return (
        <div className="grid gap-3">
          <Field label={t('Image position')}>
            <select
              className={fieldClass}
              value={block.side}
              onChange={(event) =>
                onChange({
                  ...block,
                  side: event.target.value === 'right' ? 'right' : 'left',
                })
              }
            >
              <option value="left"> {t('Left of text')} </option>
              <option value="right"> {t('Right of text')} </option>
            </select>
          </Field>
          <div
            className="grid items-start gap-4 sm:grid-cols-2"
            data-side={block.side}
          >
            <div className={block.side === 'right' ? 'sm:order-2' : undefined}>
              <ImageField
                image={block.image}
                onChange={(image) => onChange({ ...block, image })}
                onBusy={onBusy}
              />
            </div>
            {paragraph(
              t('Text beside image'),
              block.text,
              (text) => onChange({ ...block, text }),
              t('Write your text…'),
            )}
          </div>
        </div>
      );
    case 'list':
      return (
        <div className="grid gap-3">
          <Field label={t('List style')}>
            <select
              className={fieldClass}
              value={block.style}
              onChange={(event) =>
                onChange({
                  ...block,
                  style:
                    event.target.value === 'numbered' ? 'numbered' : 'bullet',
                })
              }
            >
              <option value="bullet"> {t('Bulleted')} </option>
              <option value="numbered"> {t('Numbered')} </option>
            </select>
          </Field>
          {paragraph(t('Items (one per line)'), block.text, (text) =>
            onChange({ ...block, text }),
          )}
        </div>
      );
    case 'quote':
      return (
        <div className="grid gap-3">
          {paragraph(t('Quotation'), block.text, (text) =>
            onChange({ ...block, text }),
          )}
          <Field label={t('Attribution')}>
            <input
              className={fieldClass}
              maxLength={160}
              value={block.credit}
              placeholder={t('Optional attribution')}
              onChange={(event) =>
                onChange({ ...block, credit: event.target.value })
              }
            />
          </Field>
        </div>
      );
    case 'divider':
      return <hr className="my-3 border-border" />;
  }
}

function PreviewImage({
  image,
  caption,
}: {
  image: BlogImage | null;
  caption?: string;
}) {
  return image ? (
    <figure>
      <Image
        unoptimized
        src={blogImagePath(image.id)}
        width={900}
        height={560}
        className="h-auto w-full rounded-lg"
        alt={image.alt}
      />
      {caption && (
        <figcaption className="mt-1 text-sm text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  ) : null;
}

export function PreviewBlock({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case 'table':
      return (
        <div className="knowledge-table overflow-x-auto">
          <table>
            <tbody>
              {block.text.split('\n').map((row, i) => (
                <tr key={i}>
                  {row.split('|').map((cell, j) =>
                    i ? (
                      <td className="border p-2" key={j}>
                        {cell.trim()}
                      </td>
                    ) : (
                      <th className="border p-2" key={j}>
                        {cell.trim()}
                      </th>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'link':
      return (
        <a
          href={/^https?:\/\//i.test(block.url) ? block.url : undefined}
          rel="noopener noreferrer"
          target="_blank"
        >
          {block.text} ↗
        </a>
      );
    case 'heading': {
      const Heading = block.level === 2 ? 'h2' : 'h3';
      return (
        <Heading
          className={
            block.level === 2
              ? 'text-2xl font-semibold'
              : 'text-xl font-semibold'
          }
        >
          {block.text}
        </Heading>
      );
    }
    case 'text':
      return (
        <p className="leading-relaxed whitespace-pre-line">{block.text}</p>
      );
    case 'image':
      return <PreviewImage image={block.image} caption={block.caption} />;
    case 'split':
      return (
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <div className={block.side === 'right' ? 'sm:order-2' : undefined}>
            <PreviewImage image={block.image} />
          </div>
          <p className="leading-relaxed whitespace-pre-line">{block.text}</p>
        </div>
      );
    case 'list': {
      const List = block.style === 'numbered' ? 'ol' : 'ul';
      return (
        <List
          className={
            block.style === 'numbered' ? 'list-decimal ps-6' : 'list-disc ps-6'
          }
        >
          {block.text
            .split('\n')
            .filter((line) => line.trim())
            .map((line, index) => (
              <li key={index}>{line}</li>
            ))}
        </List>
      );
    }
    case 'quote':
      return (
        <blockquote className="border-s-2 border-primary ps-4 italic">
          <p className="whitespace-pre-line">{block.text}</p>
          {block.credit && (
            <cite className="mt-1 block text-sm text-muted-foreground">
              {block.credit}
            </cite>
          )}
        </blockquote>
      );
    case 'divider':
      return <hr />;
  }
}
