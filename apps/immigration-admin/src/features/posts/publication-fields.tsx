'use client';
import { knowledgeTypes, type Editorial } from '@faraz/contracts';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, fieldClass } from './editor-fields';

export type EditorialText = Pick<
  Editorial,
  'kind' | 'author' | 'analysis' | 'seoTitle' | 'meta'
>;
export function PublicationFields({
  value,
  change,
  translation,
  changeTranslation,
}: {
  value: Editorial;
  change: (patch: Partial<Editorial>) => void;
  translation?: EditorialText;
  changeTranslation: (patch: Partial<EditorialText>) => void;
}) {
  const { locale, content } = useAdminLocale();
  const fa = locale === 'fa',
    study = value.caseStudy;
  const text = translation ?? value;
  const write = translation ? changeTranslation : change;
  const places = content.countries.filter((c) => c.slug !== 'saudi-arabia');
  return (
    <Card className="gap-4 p-5 sm:p-7">
      <h2 className="font-semibold">
        {fa ? 'تنظیمات انتشار' : 'Publication settings'}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={fa ? 'نوع محتوا' : 'Content type'}>
          <input
            className={fieldClass}
            dir="auto"
            list="kinds"
            value={text.kind}
            maxLength={160}
            onChange={(e) => write({ kind: e.target.value })}
          />
          <datalist id="kinds">
            {(translation
              ? [
                  'News',
                  'Official announcement',
                  'Analysis',
                  'Report',
                  'Article',
                  'Guide',
                ]
              : knowledgeTypes
            ).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </datalist>
        </Field>
        <Field label={fa ? 'نویسنده یا دپارتمان' : 'Author or department'}>
          <input
            className={fieldClass}
            dir="auto"
            value={text.author}
            onChange={(e) => write({ author: e.target.value })}
          />
        </Field>
        <Field label={fa ? 'تاریخ رویداد' : 'Event date'}>
          <input
            type="date"
            className={fieldClass}
            value={value.eventDate ?? ''}
            onChange={(e) => change({ eventDate: e.target.value || null })}
          />
        </Field>
        <div className="grid gap-2">
          <label>
            <input
              type="checkbox"
              checked={value.featured}
              onChange={(e) => change({ featured: e.target.checked })}
            />{' '}
            {fa ? 'مطلب ویژه' : 'Featured article'}
          </label>
          <label>
            <input
              type="checkbox"
              checked={value.englishPublished}
              onChange={(e) => change({ englishPublished: e.target.checked })}
            />{' '}
            {fa
              ? 'انتشار ترجمه انگلیسی همراه مطلب'
              : 'Publish the English translation with this article'}
          </label>
        </div>
      </div>
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer font-medium">
          {fa ? 'کشورهای مرتبط' : 'Related countries'} ·{' '}
          {places
            .filter((c) => value.countries.includes(c.slug))
            .map((c) => c.title)
            .join(' · ') ||
            (fa
              ? 'همه کشورهای منطقه منتخب'
              : 'All countries in the selected region')}
        </summary>
        <p className="my-3 text-sm text-muted-foreground">
          {fa
            ? 'با انتخاب کشور، منطقه به‌صورت خودکار تعیین می‌شود.'
            : 'Selected countries determine the regions automatically.'}
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {places.map((c) => (
            <label key={c.slug}>
              <input
                type="checkbox"
                checked={value.countries.includes(c.slug)}
                onChange={(e) =>
                  change({
                    countries: e.target.checked
                      ? [...value.countries, c.slug]
                      : value.countries.filter((k) => k !== c.slug),
                  })
                }
              />{' '}
              {c.title}
            </label>
          ))}
        </div>
      </details>
      <Field
        label={
          fa
            ? 'اهمیت این موضوع برای مخاطبان فراز'
            : 'What this means for Faraz readers'
        }
      >
        <textarea
          className={fieldClass}
          dir="auto"
          value={text.analysis}
          onChange={(e) => write({ analysis: e.target.value })}
        />
      </Field>
      <details>
        <summary className="cursor-pointer font-medium">
          {fa ? 'منابع و سئو' : 'Sources and SEO'} · {value.sources.length}
        </summary>
        <div className="mt-4 grid gap-3">
          {value.sources.map((s, i) => (
            <div
              key={i}
              className="grid items-end gap-2 sm:grid-cols-[1fr_2fr_auto]"
            >
              {(['title', 'url'] as const).map((field) => (
                <Field
                  key={field}
                  label={
                    field === 'url' ? 'URL' : fa ? 'نام منبع' : 'Source name'
                  }
                >
                  <input
                    dir={field === 'url' ? 'ltr' : 'auto'}
                    className={fieldClass}
                    value={s[field]}
                    onChange={(e) =>
                      change({
                        sources: value.sources.map((row, j) =>
                          j === i ? { ...row, [field]: e.target.value } : row,
                        ),
                      })
                    }
                  />
                </Field>
              ))}
              <Button
                variant="outline"
                type="button"
                onClick={() =>
                  change({ sources: value.sources.filter((_, j) => i !== j) })
                }
              >
                {fa ? 'حذف' : 'Remove'}
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              change({ sources: [...value.sources, { title: '', url: '' }] })
            }
          >
            {fa ? 'افزودن منبع' : 'Add source'}
          </Button>
          <Field label={fa ? 'عنوان سئو' : 'SEO title'}>
            <input
              className={fieldClass}
              value={text.seoTitle}
              onChange={(e) => write({ seoTitle: e.target.value })}
            />
          </Field>
          <Field label={fa ? 'توضیحات متا' : 'Meta description'}>
            <textarea
              className={fieldClass}
              value={text.meta}
              onChange={(e) => write({ meta: e.target.value })}
            />
          </Field>
        </div>
      </details>
      <label>
        <input
          type="checkbox"
          checked={!!study}
          onChange={(e) =>
            change({
              caseStudy: e.target.checked
                ? {
                    discipline: '',
                    goal: '',
                    steps: '',
                    outcome: '',
                    approved: false,
                  }
                : undefined,
            })
          }
        />{' '}
        {fa
          ? 'نمونه پرونده منتخب برای صفحه درباره ما'
          : 'Selected case study for About us'}
      </label>
      {study && (
        <div className="grid gap-3">
          {(['discipline', 'goal', 'steps', 'outcome'] as const).map(
            (key, i) => (
              <Field
                key={key}
                label={
                  (fa
                    ? ['رشته', 'هدف', 'مراحل انجام کار', 'نتیجه مستند']
                    : ['Discipline', 'Goal', 'Steps', 'Documented outcome'])[i]!
                }
              >
                <textarea
                  className={fieldClass}
                  value={study[key]}
                  onChange={(e) =>
                    change({ caseStudy: { ...study, [key]: e.target.value } })
                  }
                />
              </Field>
            ),
          )}
          <label>
            <input
              type="checkbox"
              checked={study.approved}
              onChange={(e) =>
                change({ caseStudy: { ...study, approved: e.target.checked } })
              }
            />{' '}
            {fa
              ? 'رضایت انتشار دریافت و اطلاعات هویتی حذف شده است.'
              : 'Consent is documented and identifying details have been removed.'}
          </label>
        </div>
      )}
    </Card>
  );
}
