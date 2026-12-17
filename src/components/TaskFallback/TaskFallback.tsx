import {useTranslation} from 'react-i18next';
import {errorStatus} from '@/api/errors';
import {ErrorState} from '@/components/ErrorState/ErrorState';
import {LoadingState} from '@/components/LoadingState/LoadingState';
import {NotFoundState} from '@/components/NotFoundState/NotFoundState';
import type {TaskFallbackProps} from './types';

export const TaskFallback = ({taskKey, error, onRetry, onBack}: TaskFallbackProps) => {
  const {t} = useTranslation();

  if (!error) {
    return <LoadingState />;
  }

  if (errorStatus(error) === 404) {
    return (
      <NotFoundState
        title={t('notFound.task.title')}
        message={t('notFound.task.text', {key: taskKey})}
        actionLabel={t('notFound.backToTasks')}
        onAction={onBack}
      />
    );
  }

  return <ErrorState message={t('error.load')} onRetry={onRetry} />;
};
