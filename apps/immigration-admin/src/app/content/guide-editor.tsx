'use client';
import { ChevronDown, FileText, Image as Photo, ListTree } from 'lucide-react';
import { guideFields, guideKeys, type GuideField } from '@faraz/guides';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import {
  InlineField as Field,
  useFields,
  type FieldWorkspace,
} from './inline-field';
import { editorLabel } from './editor-labels';

const groups = [
  'services',
  'countries',
  'disciplines',
  'pathways',
  'roadmap',
  'about',
];
export function firstGuide(group: string) {
  return guideKeys.find((key) => key.split('/')[0] === group);
}

function blocks(page: string) {
  const order = [
    'header',
    'notice',
    ...new Set(
      guideFields(page)
        .map((f) => f.block)
        .filter((block) => /^\d+$/.test(block)),
    ),
    'sources',
    'seo',
  ];
  return order.filter((key) => guideFields(page).some((f) => f.block === key));
}

type Picker = {
  value: FieldWorkspace['value'];
  page: string;
  block: string;
  selectPage: (key: string) => void;
  selectBlock: (id: string) => void;
  changed: (id: string) => boolean;
};
export function GuidePicker({
  value,
  page,
  block,
  selectPage,
  selectBlock,
  changed,
}: Picker) {
  const { locale } = useAdminLocale();
  const fa = locale === 'fa';
  const group = page.split('/')[0]!;
  const list = guideKeys.filter((key) => key.split('/')[0] === group);
  const fields = guideFields(page, locale);
  const labels: Record<string, string> = {
    header: fa ? 'معرفی و تصویر صفحه' : 'Page introduction',
    notice: fa ? 'اطلاعیه' : 'Notice',
    sources: fa ? 'منابع و پیوندها' : 'Sources and links',
    seo: fa ? 'نمایش در جست‌وجو' : 'Search preview',
  };
  return (
    <div className="guide-picker">
      <label>
        <FileText size={16} />
        <span>{fa ? 'گروه صفحات' : 'Page category'}</span>
        <select
          value={group}
          onChange={(e) => selectPage(firstGuide(e.target.value)!)}
        >
          {groups.map((id) => (
            <option key={id} value={id}>
              {editorLabel(id, locale)}
            </option>
          ))}
        </select>
        <ChevronDown size={14} />
      </label>
      <label>
        <Photo size={16} />
        <span>{fa ? 'صفحه' : 'Page'}</span>
        <select value={page} onChange={(e) => selectPage(e.target.value)}>
          {list.map((key) => (
            <option key={key} value={key}>
              {guideFields(key).some((f) => changed(f.id)) ? '● ' : ''}
              {value('guides/' + key + '/title', locale)}
            </option>
          ))}
        </select>
        <ChevronDown size={14} />
      </label>
      <label>
        <ListTree size={16} />
        <span>{fa ? 'بخش صفحه' : 'Section of page'}</span>
        <select value={block} onChange={(e) => selectBlock(e.target.value)}>
          {blocks(page).map((id) => {
            const groupFields = fields.filter((f) => f.block === id);
            const name =
              labels[id] ??
              (Number(id) + 1).toLocaleString(locale) +
                ' · ' +
                value('guides/' + page + '/sections/' + id + '/title', locale);
            return (
              <option key={id} value={id}>
                {groupFields.some((f) => changed(f.id)) ? '● ' : ''}
                {name}
              </option>
            );
          })}
        </select>
        <ChevronDown size={14} />
      </label>
    </div>
  );
}

function Part({ field }: { field: GuideField }) {
  const { id, name, kind } = field;
  const appearance =
    kind === 'image'
      ? 'image'
      : name === 'title'
        ? 'heading'
        : ['q', 'sub', 'source'].includes(name)
          ? 'card-title'
          : name === 'eyebrow'
            ? 'label'
            : ['label', 'action'].includes(name)
              ? 'primary'
              : 'body';
  return (
    <Field
      id={id}
      appearance={appearance}
      caption={
        kind === 'link' ||
        ['alt', 'description', 'seo', 'a', 'lead', 'image'].includes(name)
      }
    />
  );
}

export function GuidePreview({ page, block }: { page: string; block: string }) {
  const { lang, value } = useFields();
  const fields = guideFields(page, lang).filter((f) => f.block === block);
  const prefix = 'guides/' + page + '/';
  const title = value(prefix + 'title', lang);
  const groups = new Map<string, GuideField[]>();
  for (const field of fields) {
    const path = field.path;
    const item = path.indexOf('items');
    const key =
      item >= 0
        ? path.slice(0, item + 2).join('/')
        : path.includes('sources')
          ? path.slice(0, -1).join('/')
          : field.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(field);
  }
  return (
    <div className="guide-sheet">
      <div className="guide-page-title">
        <bdi>{title}</bdi>
        <small dir="ltr">/{page}</small>
      </div>
      {block === 'seo' && (
        <div className="guide-snippet">
          <span>{value(prefix + 'seo', lang) || title}</span>
          <p>
            {value(prefix + 'description', lang) ||
              value(prefix + 'lead', lang)}
          </p>
        </div>
      )}
      {block === 'header' && page === 'about' && (
        <Field id="images/journey" appearance="image" caption />
      )}
      {Array.from(groups, ([key, items]) => {
        const first = items[0]!;
        if (first.name === 'cell') {
          const table = items.filter((f) => f.name === 'cell');
          const images = items.filter((f) => f.kind === 'image');
          return (
            <div key={key} className="guide-cells">
              {table.map((field, i) => (
                <div key={field.id}>
                  {images[i] && <Part field={images[i]} />}
                  <Part field={field} />
                </div>
              ))}
            </div>
          );
        }
        return (
          <div
            key={key}
            className={items.length > 1 ? 'guide-pair' : undefined}
          >
            {items.map((f) => (
              <Part key={f.id} field={f} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
