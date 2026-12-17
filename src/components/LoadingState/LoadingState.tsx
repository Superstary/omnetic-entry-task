import {useTranslation} from 'react-i18next';
import {Spinner} from '@/components/ui/Spinner';

export const LoadingState = () => {
  const {t} = useTranslation();

  return (
    <div className="flex size-full min-h-48 flex-1 items-center justify-center">
      <Spinner className="size-6 text-brand" aria-label={t('common.loading')} />
    </div>
  );
};
