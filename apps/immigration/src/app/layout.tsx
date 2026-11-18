import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Faraz Immigration', template: '%s · Faraz Immigration' },
  description: 'The Faraz Immigration website.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand" aria-label="Faraz Immigration home">
            <span className="brand-symbol" aria-hidden="true" />
            Faraz <span className="brand-secondary">Immigration</span>
          </Link>
          <Link href="/status" className="status-link">
            Service status <span aria-hidden="true">↗</span>
          </Link>
        </header>
        {children}
      </body>
    </html>
  );
}
