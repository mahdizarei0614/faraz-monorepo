'use client';
import { useId, type RefObject } from 'react';
import { useLocale } from '../i18n/locale-provider';
import { ContactForm } from '../landing/contact-form';
import './service-grid.css';
import './services-page.css';

export function ServiceConsultation({
  title,
  dialog,
  service,
  subject,
}: {
  title: string;
  dialog: RefObject<HTMLDialogElement | null>;
  service?: string;
  subject?: string;
}) {
  const { t } = useLocale();
  const formTitle = useId();
  return (
    <dialog
      ref={dialog}
      className="service-dialog"
      aria-labelledby={formTitle}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="service-dialog-panel">
        <header className="service-dialog-header">
          <h2 id={formTitle}>{title}</h2>
          <button
            type="button"
            className="service-dialog-close"
            aria-label={t('بستن')}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </header>
        <div className="service-dialog-reading">
          <ContactForm
            key={subject}
            consultation
            context={{ service }}
            subject={subject}
          />
        </div>
      </div>
    </dialog>
  );
}
