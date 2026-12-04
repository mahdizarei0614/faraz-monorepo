'use client';
import { useAdminLocale } from '@/features/i18n/admin-locale';

import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Button } from '@/components/ui/button';

export function RefreshButton() {
  const { t } = useAdminLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      <RefreshCw
        aria-hidden="true"
        className={pending ? 'motion-safe:animate-spin' : ''}
      />
      {pending ? t('Checking…') : t('Check again')}
    </Button>
  );
}
