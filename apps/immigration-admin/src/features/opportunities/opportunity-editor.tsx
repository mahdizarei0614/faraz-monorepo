'use client';
import { useAdminLocale } from '@/features/i18n/admin-locale';

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  opportunityInputSchema,
  type Opportunity,
  type OpportunityInput,
} from '@faraz/contracts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, fieldClass } from '../posts/editor-fields';
import { saveEntry, removeEntry } from './actions';
export function OpportunityEditor({ initial }: { initial?: Opportunity }) {
  const { t, locale, content } = useAdminLocale();
  const router = useRouter();
  const [record, setRecord] = useState(initial);
  const [publication, setPublication] = useState(
    initial?.hidden ? 'hidden' : initial?.active ? 'active' : 'inactive',
  );
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, startTransition] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = opportunityInputSchema.safeParse({
      ...values,
      active: publication === 'active',
      hidden: publication === 'hidden',
      demo: values.demo === 'on',
      featured: values.featured === 'on',
      imported: initial?.imported ?? false,
      english: Object.fromEntries(
        Object.entries(values)
          .filter(([key, value]) => key.startsWith('en_') && value)
          .map(([key, value]) => [key.slice(3), value]),
      ),
      deadline: values.deadline || null,
      reviewedAt: values.reviewedAt || null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t('Check the fields.'));
      return;
    }
    startTransition(async () => {
      setError('');
      setNotice('');
      const result = await saveEntry(parsed.data as OpportunityInput, record);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.entry) {
        setRecord(result.entry);
        setDirty(false);
        setNotice(
          t(
            'Saved. Website visibility and application availability are updated.',
          ),
        );
        if (!record) router.replace(`/opportunities/${result.entry.id}`);
        router.refresh();
      }
    });
  }
  const simpleFields = [
    ['title', t('Title'), 180],
    ['organization', t('University / research centre / employer'), 200],
    ['discipline', t('Field / discipline'), 400],
    ['location', t('City / location'), 400],
    ['positionType', t('Degree / position type'), 400],
    ['funding', t('Funding'), 400],
    ['registration', t('Professional registration / equivalency'), 400],
  ] as const;
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/opportunities" className="text-sm text-muted-foreground">
            {t('Opportunities')}
          </Link>
          <h1 className="mt-3 text-3xl font-semibold">
            {initial ? t('Edit opportunity') : t('New opportunity')}
          </h1>
        </div>
        {record && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => dialog.current?.showModal()}
          >
            {t('Delete')}
          </Button>
        )}
      </div>
      {error && (
        <p className="mb-5 text-sm text-destructive" role="alert">
          {t(error)}
        </p>
      )}
      {notice && (
        <p className="mb-5 text-sm text-primary" role="status">
          {t(notice)}
        </p>
      )}
      <form
        onSubmit={submit}
        onChange={() => {
          setDirty(true);
          setNotice('');
        }}
      >
        <section className="opportunity-publishing">
          <h2> {t('Website visibility')} </h2>
          <p> {t('Choose exactly how this listing appears to visitors.')} </p>
          <div className="opportunity-publishing-options">
            {(
              [
                [
                  'active',
                  t('Active'),
                  t(
                    'Shown first. Visitors can enquire about this opportunity.',
                  ),
                ],
                [
                  'inactive',
                  t('Inactive'),
                  t('Stays visible with applications closed.'),
                ],
                [
                  'hidden',
                  t('Hidden'),
                  t('Completely removed from public lists and detail pages.'),
                ],
              ] as const
            ).map(([value, label, description]) => (
              <label
                key={value}
                data-state={value}
                data-selected={publication === value}
              >
                <input
                  type="radio"
                  name="publication"
                  value={value}
                  checked={publication === value}
                  disabled={busy}
                  onChange={() => setPublication(value)}
                />
                <strong>{t(label)}</strong>
                <span>{description}</span>
              </label>
            ))}
          </div>
        </section>
        <Card className="p-5 sm:p-8">
          <fieldset
            disabled={busy}
            className="grid min-w-0 gap-5 sm:grid-cols-2"
          >
            <Field label={t('Type')}>
              <select
                className={fieldClass}
                name="kind"
                defaultValue={initial?.kind ?? 'academic'}
              >
                <option value="academic"> {t('Academic positions')} </option>
                <option value="work"> {t('Work positions')} </option>
              </select>
            </Field>
            <Field label={t('Country')}>
              <select
                className={fieldClass}
                name="country"
                required
                defaultValue={initial?.country ?? ''}
              >
                <option value="" disabled>
                  {t('Choose country')}
                </option>
                {content.countries.map((country) => (
                  <option key={country.slug} value={country.slug}>
                    {country.title}
                  </option>
                ))}
              </select>
            </Field>
            {simpleFields.map(([name, label, max]) => (
              <Field key={name} label={label}>
                <input
                  className={fieldClass}
                  name={name}
                  maxLength={max}
                  dir="auto"
                  required={name === 'title' || name === 'organization'}
                  defaultValue={initial?.[name] ?? ''}
                />
              </Field>
            ))}
            <Field label={t('Official source (HTTPS)')}>
              <input
                className={fieldClass}
                name="officialUrl"
                type="url"
                maxLength={2000}
                defaultValue={initial?.officialUrl ?? ''}
                placeholder="https://…"
              />
            </Field>
            <Field label={t('Application deadline (UTC, inclusive)')}>
              <input
                className={fieldClass}
                name="deadline"
                type="date"
                defaultValue={initial?.deadline ?? ''}
              />
            </Field>
            <Field label={t('Last verified by Faraz')}>
              <input
                className={fieldClass}
                name="reviewedAt"
                type="date"
                defaultValue={initial?.reviewedAt ?? ''}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t('Description')}>
                <textarea
                  className={fieldClass}
                  name="description"
                  dir="auto"
                  rows={6}
                  maxLength={12000}
                  defaultValue={initial?.description ?? ''}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label={t('Requirements')}>
                <textarea
                  className={fieldClass}
                  name="requirements"
                  dir="auto"
                  rows={3}
                  maxLength={4000}
                  defaultValue={initial?.requirements ?? ''}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <details className="opportunity-translations">
                <summary>
                  {' '}
                  {t('English translation')}{' '}
                  <span>
                    {t('Optional · shown when visitors switch to English')}
                  </span>
                </summary>
                <div className="opportunity-translation-fields">
                  {simpleFields.map(([name, label, max]) => (
                    <Field key={name} label={label}>
                      <input
                        className={fieldClass}
                        name={`en_${name}`}
                        maxLength={max}
                        dir="ltr"
                        defaultValue={initial?.english[name] ?? ''}
                      />
                    </Field>
                  ))}
                  <Field label={t('English description')}>
                    <textarea
                      className={fieldClass}
                      name="en_description"
                      rows={5}
                      maxLength={12000}
                      dir="ltr"
                      defaultValue={initial?.english.description ?? ''}
                    />
                  </Field>
                  <Field label={t('English requirements')}>
                    <textarea
                      className={fieldClass}
                      name="en_requirements"
                      rows={3}
                      maxLength={4000}
                      dir="ltr"
                      defaultValue={initial?.english.requirements ?? ''}
                    />
                  </Field>
                </div>
              </details>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={initial?.featured ?? false}
              />
              {locale === 'fa' ? 'نمایش در صفحه اصلی' : 'Feature on homepage'}
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                name="demo"
                defaultChecked={initial?.demo ?? false}
              />
              {t('Demonstration listing')}
            </label>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t(
                'Real active listings need a description, official HTTPS source and verification date. Demo listings are clearly labelled on the website. Passed deadlines close applications automatically.',
              )}
            </p>
            <Button type="submit" className="w-fit" disabled={busy}>
              {busy ? t('Saving…') : t('Save opportunity')}
            </Button>
            <span className="text-xs text-muted-foreground">
              {dirty
                ? t('Unsaved changes')
                : record
                  ? `${t('Revision')} ${record.revision.toLocaleString(locale)}`
                  : t('New record')}
            </span>
          </fieldset>
        </Card>
      </form>
      <dialog
        ref={dialog}
        className="w-[min(92vw,440px)] rounded-2xl border bg-background p-6 text-foreground backdrop:bg-black/40"
      >
        <h2 className="text-xl font-semibold">
          {t('Delete this opportunity?')}
        </h2>
        <p className="my-4 text-sm text-muted-foreground">
          {t('Existing enquiries keep their saved opportunity title.')}
        </p>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            {t('Cancel')}
          </Button>
          <Button
            disabled={busy}
            onClick={() => {
              if (!record) return;
              startTransition(async () => {
                const result = await removeEntry(record.id, record.revision);
                if (result.error) {
                  setError(result.error);
                  dialog.current?.close();
                  return;
                }
                setDirty(false);
                router.push('/opportunities');
                router.refresh();
              });
            }}
          >
            {t('Delete')}
          </Button>
        </div>
      </dialog>
    </>
  );
}
