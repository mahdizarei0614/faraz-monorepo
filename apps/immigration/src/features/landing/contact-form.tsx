'use client';
import { useId, useRef, useState, type FormEvent } from 'react';
import { enquiryInputSchema, type EnquiryInput } from '@faraz/contracts';
import { useLocale } from '../i18n/locale-provider';
type Context = Partial<
  Pick<
    EnquiryInput,
    'service' | 'discipline' | 'country' | 'pathway' | 'opportunityId'
  >
>;
type Feedback = '' | 'validation' | 'saving' | 'saved' | 'failed' | 'inactive';
export function ContactForm({
  consultation = false,
  context = {},
  opportunityTitle = '',
  subject = '',
}: {
  consultation?: boolean;
  context?: Context;
  opportunityTitle?: string;
  subject?: string;
}) {
  const { content: c, t } = useLocale();
  const subjectId = useId();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>('');
  const [receiptId, setReceiptId] = useState('');
  const key = useRef<{ body: string; id: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const payload = {
      ...context,
      ...fields,
      kind: consultation ? 'consultation' : 'contact',
    };
    const serialized = JSON.stringify(payload);
    if (!key.current || key.current.body !== serialized)
      key.current = { body: serialized, id: crypto.randomUUID() };
    const parsed = enquiryInputSchema.safeParse({
      ...payload,
      requestId: key.current.id,
    });
    if (!parsed.success) {
      setFeedback('validation');
      const field = String(parsed.error.issues[0]?.path[0] ?? 'name');
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
      return;
    }
    setBusy(true);
    setFeedback('saving');
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const receipt = await response.json();
      if (!response.ok || !receipt.id) {
        setFeedback(
          response.status === 400 && context.opportunityId
            ? 'inactive'
            : 'failed',
        );
        return;
      }
      setReceiptId(receipt.id);
      setFeedback('saved');
      form.reset();
      key.current = null;
    } catch {
      setFeedback('failed');
    } finally {
      setBusy(false);
    }
  }
  const message =
    feedback === 'validation'
      ? 'نام، شماره تماس، موضوع و پیام را کامل کنید و گزینه‌های فرم را بررسی کنید.'
      : feedback === 'saving'
        ? 'در حال ثبت…'
        : feedback === 'saved'
          ? 'درخواست شما ثبت شد. کد پیگیری:'
          : feedback === 'inactive'
            ? 'فرصت انتخاب‌شده دیگر فعال نیست. لطفاً فرم مشاوره را دوباره باز کنید.'
            : feedback === 'failed'
              ? 'ثبت پیام انجام نشد. دوباره تلاش کنید.'
              : '';
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <datalist id={subjectId}>
        {c.services.map((service) => (
          <option key={service.slug} value={service.title} />
        ))}
        <option value={t('پیگیری پرونده')} />
      </datalist>
      {opportunityTitle && (
        <p className="form-context">
          {t('درخواست بررسی و اقدام')}: {opportunityTitle}
        </p>
      )}
      <fieldset disabled={busy} className="form-fields">
        <div className="form-pair">
          <label>
            {t('نام')}
            <input
              name="name"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </label>
          <label>
            {t('شماره تماس')}
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              dir="auto"
              minLength={7}
              maxLength={32}
              required
            />
          </label>
        </div>
        <div className="form-pair">
          <label>
            {t('ایمیل')} <span className="optional-label">{t('اختیاری')}</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={200}
              dir="auto"
            />
          </label>
          <label>
            {t('موضوع')}
            <input
              name="subject"
              maxLength={200}
              defaultValue={
                subject || (consultation ? t('درخواست مشاوره تخصصی') : '')
              }
              list={subjectId}
              required
            />
          </label>
        </div>
        {consultation && (
          <div className="form-pair">
            {(
              [
                ['service', 'خدمت', c.services],
                ['discipline', 'رشته', c.disciplines],
                ['country', 'کشور مقصد', c.countries],
                ['pathway', 'مسیر', c.pathways],
              ] as const
            ).map(([name, label, items]) => (
              <label key={name}>
                {t(label)}
                <select name={name} defaultValue={context[name] ?? ''}>
                  <option value="">{t('انتخاب کنید')}</option>
                  {items
                    .filter((item) => item.slug !== 'saudi-arabia')
                    .map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.title}
                      </option>
                    ))}
                </select>
              </label>
            ))}
          </div>
        )}
        <label>
          {t('پیام')}
          <textarea name="message" rows={3} maxLength={6000} required />
        </label>
        <button className="pill-button pill-primary" type="submit">
          {t(
            busy
              ? 'در حال ثبت…'
              : consultation
                ? 'ثبت درخواست مشاوره'
                : 'ارسال پیام',
          )}{' '}
          <span aria-hidden="true">↗</span>
        </button>
      </fieldset>
      <div
        className="form-status"
        role={
          ['validation', 'failed', 'inactive'].includes(feedback)
            ? 'alert'
            : 'status'
        }
        aria-live="polite"
      >
        {t(message)}
        {feedback === 'saved' && (
          <>
            {' '}
            <bdi dir="ltr">{receiptId}</bdi>
          </>
        )}
      </div>
    </form>
  );
}
