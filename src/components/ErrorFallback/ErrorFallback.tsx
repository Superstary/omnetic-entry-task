import {useTranslation} from 'react-i18next';
import {ErrorState} from '@/components/ErrorState/ErrorState';
import {Card} from '@/components/ui/Card';

export const ErrorFallback = () => {
  const {t} = useTranslation();

  const reload = () => window.location.reload();

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <Card>
        <ErrorState message={t('error.unexpected')} onRetry={reload} />
      </Card>
    </main>
  );
};
