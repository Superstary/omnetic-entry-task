import {useTranslation} from 'react-i18next';
import IconBackwards from '@/assets/icons/icon-backwards.svg?react';
import {TaskKey} from '@/components/TaskKey/TaskKey';
import {Button} from '@/components/ui/Button';
import type {TaskHeaderProps} from './types';

export const TaskHeader = ({heading, taskKey, onBack}: TaskHeaderProps) => {
  const {t} = useTranslation();

  return (
    <div className="mb-6 flex items-center gap-3">
      <Button variant="ghost" size="icon" aria-label={t('common.back')} onClick={onBack}>
        <IconBackwards className="size-4" />
      </Button>
      <h1 className="min-w-0 text-h3 font-h1 wrap-anywhere">{heading}</h1>
      {taskKey && <TaskKey value={taskKey} />}
    </div>
  );
};
