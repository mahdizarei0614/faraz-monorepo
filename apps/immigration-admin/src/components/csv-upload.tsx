'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FileUp } from 'lucide-react';
import {
  parseOpportunities,
  parseKnowledge,
  knowledgeHeader,
} from '@faraz/contracts';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import { uploadPositions } from '@/features/opportunities/actions';
import { uploadKnowledge } from '@/features/posts/actions';
import { fieldClass } from '@/features/posts/editor-fields';
import { Button } from './ui/button';

export function CsvUpload({ mode }: { mode: 'opportunities' | 'knowledge' }) {
  const { locale } = useAdminLocale();
  const fa = locale === 'fa',
    jobs = mode === 'opportunities';
  const [pending, run] = useTransition();
  const router = useRouter();
  const [file, setFile] = useState<{
    name: string;
    source: string;
    count: number;
    featured: number;
  } | null>(null);
  const [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const [start, setStart] = useState(''),
    [daily, setDaily] = useState(1);
  const header = jobs
    ? 'PositionTitle,InstitutionName,PositionType,Country,RequiredDegree,Amount,Deadline,IsFeatured'
    : knowledgeHeader;
  const name = jobs
    ? 'FARAZ_Website_Source_Audit_' +
      new Date().toISOString().slice(0, 10) +
      '.csv'
    : 'knowledge.csv';
  function choose(input: HTMLInputElement) {
    const item = input.files?.[0];
    input.value = '';
    setMessage('');
    setError('');
    setFile(null);
    if (!item) return;
    run(async () => {
      try {
        if (item.size > 800000 || !item.name.toLowerCase().endsWith('.csv'))
          throw new Error(
            fa ? 'فایل CSV حداکثر ۸۰۰ کیلوبایت' : 'Choose a CSV up to 800 KB.',
          );
        const source = await item.text();
        const rows = jobs
          ? parseOpportunities(item.name, source)
          : parseKnowledge(source);
        setFile({
          name: item.name,
          source,
          count: rows.length,
          featured: rows.filter((row) =>
            'featured' in row ? row.featured : row.editorial?.featured,
          ).length,
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'CSV');
      }
    });
  }
  function submit() {
    if (!file) return;
    run(async () => {
      try {
        const result = jobs
          ? await uploadPositions(file.name, file.source)
          : await uploadKnowledge(
              file.source,
              start ? new Date(start).toISOString() : new Date().toISOString(),
              daily,
            );
        if ('error' in result) {
          setError(result.error);
          return;
        }
        setMessage(
          result.count.toLocaleString(locale) +
            (fa ? ' ردیف ثبت شد.' : ' rows imported.'),
        );
        setFile(null);
        setError('');
        router.refresh();
      } catch {
        setError(
          fa
            ? 'بارگذاری انجام نشد. دوباره تلاش کنید.'
            : 'Upload failed. Please retry.',
        );
      }
    });
  }
  return (
    <details className="mb-5 rounded-xl border bg-white p-4 text-sm">
      <summary className="cursor-pointer font-semibold text-primary">
        <FileUp className="mx-2 inline size-4" />
        {jobs
          ? fa
            ? 'جایگزینی ماهانه فرصت‌ها از فایل CSV'
            : 'Replace monthly listings from CSV'
          : fa
            ? 'ورود گروهی و زمان‌بندی انتشار'
            : 'Import and schedule articles'}
      </summary>
      <fieldset className="mt-4 grid gap-4" disabled={pending}>
        <p className="leading-relaxed text-muted-foreground">
          {jobs
            ? fa
              ? 'فایل تأییدشده جای همه فرصت‌های قبلی را می‌گیرد. تاریخ نام فایل را به‌روز کنید.'
              : 'A confirmed import replaces all existing listings. Update the date in the filename.'
            : fa
              ? 'کشورها را با کد دوحرفی و | جدا کنید. هر ردیف یک مطلب با شناسه یکتا است. زمان شروع به وقت محلی است. با زمان خالی، انتشار از همین حالا شروع می‌شود.'
              : 'Separate country codes with |. Use a unique slug per row. Times are local. Leave the start blank to begin immediately.'}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <a
            className="underline"
            download={name}
            href={
              'data:text/csv;charset=utf-8,' +
              encodeURIComponent('\ufeff' + header + '\r\n')
            }
          >
            {fa ? 'دریافت الگو' : 'Download template'}
          </a>
          <input
            type="file"
            accept=".csv,text/csv"
            aria-label="CSV"
            className="min-w-0 flex-1 cursor-pointer file:rounded-lg file:bg-secondary file:px-4 file:py-2"
            onChange={(e) => choose(e.currentTarget)}
          />
        </div>
        {file && (
          <div className="grid gap-3 rounded-lg bg-secondary/70 p-4">
            <p>
              <bdi>{file.name}</bdi> · {file.count.toLocaleString(locale)}{' '}
              {fa ? 'ردیف' : 'rows'} · {file.featured.toLocaleString(locale)}{' '}
              {fa ? 'ویژه' : 'featured'}
            </p>
            {!jobs && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  {fa ? 'زمان شروع' : 'Start time'}
                  <input
                    type="datetime-local"
                    className={fieldClass}
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </label>
                <label>
                  {fa ? 'تعداد در روز' : 'Articles per day'}
                  <input
                    type="number"
                    min="1"
                    max="100"
                    className={fieldClass}
                    value={daily}
                    onChange={(e) => setDaily(e.target.valueAsNumber || 1)}
                  />
                </label>
              </div>
            )}
            <div className="flex gap-3">
              <Button
                type="button"
                disabled={!Number.isInteger(daily) || daily < 1 || daily > 100}
                onClick={submit}
              >
                {jobs
                  ? fa
                    ? 'تأیید جایگزینی همه فرصت‌ها'
                    : 'Confirm full replacement'
                  : fa
                    ? 'تأیید برنامه انتشار'
                    : 'Confirm publication schedule'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFile(null)}
              >
                {fa ? 'انصراف' : 'Cancel'}
              </Button>
            </div>
          </div>
        )}
        {pending && <p role="status">{fa ? 'در حال بررسی…' : 'Processing…'}</p>}
        {message && <p role="status">{message}</p>}
        {error && (
          <p role="alert" className="text-destructive">
            {fa ? 'خطا در ورود داده‌ها' : 'Import error'} · <bdi>{error}</bdi>
          </p>
        )}
      </fieldset>
    </details>
  );
}
