import type { ReactNode } from 'react';
export function ContactIcon({ href }: { href: string }) {
  let mark: ReactNode;
  let brand: string;
  if (href.includes('instagram.com')) {
    brand = 'instagram';
    mark = (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none" />
      </>
    );
  } else if (href.includes('t.me')) {
    brand = 'telegram';
    mark = (
      <>
        <path
          d="m21 4-3.5 16-5.3-4.2-3 2.6.5-5.1L18 6.8 6.7 12 3 10.5Z"
          strokeLinejoin="round"
        />
        <path d="m9.7 13.3 2.5 2.5" />
      </>
    );
  } else if (href.includes('wa.me')) {
    brand = 'whatsapp';
    mark = (
      <>
        <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.3-4.8a8.5 8.5 0 1 1 16.2-3.9Z" />
        <path
          d="M8 7.5c-.7 1-.1 3.2 2.1 5.5s4.5 2.9 5.6 2.2l.8-1.4-2.5-1.2-.8.9c-1.5-.7-2.6-1.8-3.3-3.3l.8-.9-1.3-2.4Z"
          strokeLinejoin="round"
        />
      </>
    );
  } else if (href.includes('ble.ir')) {
    brand = 'bale';
    mark = (
      <>
        <path d="M19 14c1.8-2.7 1.2-6.3-1.5-8.2A8.5 8.5 0 0 0 5 8.2C2.3 12 3.7 17 7.5 18.7L5 21l6-1.3c3.1.1 6.1-1.3 8-3.7" />
        <path
          d="m8 11 3 3 6-7"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    );
  } else if (href.startsWith('tel:')) {
    brand = 'phone';
    mark = (
      <path
        d="m7 3 3 4-2 3a14 14 0 0 0 6 6l3-2 4 3-1 3C11 23 1 13 4 4Z"
        strokeLinejoin="round"
      />
    );
  } else {
    brand = 'email';
    mark = (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" strokeLinejoin="round" />
      </>
    );
  }
  return (
    <span className={`contact-icon contact-icon-${brand}`} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        {mark}
      </svg>
    </span>
  );
}
