'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Pencil, X } from 'lucide-react';
import { catalogues, serviceIcons, websitePhraseId } from '@faraz/contracts';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import { InlineField as Field, useFields } from './inline-field';

function ServiceMark({ icon }: { icon: string }) {
  return (
    <svg
      className="service-mark"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={serviceIcons[icon]?.path} />
    </svg>
  );
}

export function ServiceCards({
  onSelect,
}: {
  onSelect: (slug: string) => void;
}) {
  const { lang, value, isChanged } = useFields();
  const { t } = useAdminLocale();
  return (
    <div className="service-edit-grid">
      {catalogues[lang].services.map(({ slug }) => {
        const prefix = 'services/' + slug + '/';
        const title = value(prefix + 'title', lang);
        const changed = [
          'title',
          'description',
          'caption',
          'fullDescription',
          'contactLabel',
          'imageTitle',
          'icon',
        ].some((key) => isChanged(prefix + key, lang));
        return (
          <button
            key={slug}
            type="button"
            className="service-edit-card"
            value={slug}
            data-dirty={changed || undefined}
            aria-haspopup="dialog"
            aria-label={t('Edit service') + ' · ' + title}
            onClick={() => onSelect(slug)}
          >
            <ServiceMark icon={value(prefix + 'icon', lang)} />
            <strong>{title}</strong>
            <Pencil size={15} aria-hidden="true" />
            <span>{value(prefix + 'description', lang)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ServiceEditorDialog({
  controls,
  changeCount,
  onReview,
  children,
  onDismiss,
}: {
  controls: ReactNode;
  changeCount: number;
  onReview: () => void;
  children: ReactNode;
  onDismiss: () => void;
}) {
  const { t, locale } = useAdminLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="service-edit-dialog"
      aria-labelledby="service-editor-title"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <div className="service-edit-layout">
        <header className="service-edit-bar">
          <h2 id="service-editor-title">{t('Edit service')}</h2>
          {controls}
          <button
            type="button"
            aria-label={t('Close')}
            className="service-edit-close"
            onClick={onDismiss}
          >
            <X size={20} />
          </button>
        </header>
        <div className="service-edit-pages">{children}</div>
        {changeCount > 0 && (
          <footer className="service-edit-footer">
            <button className="review-button" type="button" onClick={onReview}>
              {t('Review changes')} <b>{changeCount.toLocaleString(locale)}</b>
            </button>
          </footer>
        )}
      </div>
    </dialog>
  );
}

export function ServiceEditorSheet({
  slug,
  openGuide,
}: {
  slug: string;
  openGuide: () => void;
}) {
  const { lang, value } = useFields();
  const { t } = useAdminLocale();
  const prefix = 'services/' + slug + '/';
  const title = value(prefix + 'title', lang);
  const icon = value(prefix + 'icon', lang);
  return (
    <section
      className="service-edit-sheet sheet-body"
      lang={lang}
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
    >
      <div className="service-edit-caption">
        <h3>{t('Service card')}</h3>
        <span>{lang === 'fa' ? 'فارسی' : 'English'}</span>
      </div>
      <div className="service-edit-face">
        <div className="service-edit-mark">
          <ServiceMark icon={icon} />
          <Field id={prefix + 'icon'} appearance="label" caption />
        </div>
        <Field id={prefix + 'title'} appearance="card-title" caption />
        <Field id={prefix + 'description'} caption />
      </div>
      <button
        type="button"
        className="studio-link guide-open"
        onClick={openGuide}
      >
        {lang === 'fa'
          ? 'ویرایش صفحه کامل این خدمت'
          : 'Edit the full service page'}{' '}
        ↗
      </button>
      <h3>{t('Service details')}</h3>
      <div className="service-edit-detail">
        <div className="service-edit-detail-heading">
          <ServiceMark icon={icon} />
          <strong>{title}</strong>
        </div>
        <Field id={prefix + 'caption'} caption />
        <Field id={prefix + 'fullDescription'} caption />
        <div className="service-edit-action">
          <Field
            id={prefix + 'contactLabel'}
            appearance="primary"
            caption
            fallback={value(websitePhraseId('ارتباط با ما')!, lang)}
          />
        </div>
      </div>
      {slug === 'language' && (
        <div className="service-edit-detail">
          <strong>
            {lang === 'fa'
              ? 'ظرفیت دوره‌ها · مشترک بین دو زبان'
              : 'Availability · shared across languages'}
          </strong>
          {[
            'IELTS',
            'TOEFL',
            'German',
            'French',
            'Spanish',
            'Portuguese',
            'Chinese',
            'Japanese',
          ].map((course) => (
            <div
              className="flex items-center justify-between gap-3"
              key={course}
            >
              <Field id={'courses/' + course + '/title'} appearance="label" />
              <Field id={'courses/' + course + '/capacity'} />
            </div>
          ))}
        </div>
      )}
      {slug === 'consultation' && (
        <div className="service-edit-detail">
          <strong>
            {lang === 'fa'
              ? 'زمان انتظار مشاوره عادی و ویژه'
              : 'Standard and priority wait times'}
          </strong>
          <Field id="consultations/regular" />
          <Field id="consultations/vip" />
        </div>
      )}
      <details className="preview-details">
        <summary>{t('Page details')}</summary>
        <div>
          <Field id={prefix + 'imageTitle'} caption />
        </div>
      </details>
    </section>
  );
}
