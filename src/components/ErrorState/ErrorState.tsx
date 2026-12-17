import {useTranslation} from 'react-i18next';
import {Alert} from '@/components/ui/Alert';
import {Button} from '@/components/ui/Button';
import type {ErrorStateProps} from './types';

export const ErrorState = ({message, onRetry}: ErrorStateProps) => {
  const {t} = useTranslation();

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <Alert variant="danger">{message}</Alert>
      <Button variant="ghost" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  );
};
