import {useTranslation} from 'react-i18next';
import IconForward from '@/assets/icons/icon-forward.svg?react';
import {TaskHeader} from '@/components/TaskHeader/TaskHeader';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Checkbox} from '@/components/ui/Checkbox';
import {Label} from '@/components/ui/Label';
import {TOGGLE_ID} from './constants';
import type {TaskDetailProps} from './types';

export const TaskDetail = ({
  task,
  onBack,
  onEdit,
  onToggle,
  onDelete,
  busy = false,
}: TaskDetailProps) => {
  const {t} = useTranslation();

  const toggleLabel = t(task.completed ? 'task.markIncomplete' : 'taskDetail.markCompleted');

  return (
    <Card>
      <TaskHeader heading={task.title} taskKey={task.key} onBack={onBack} />

      {task.description ? (
        <p className="mb-6 text-small whitespace-pre-wrap text-primary wrap-anywhere">
          {task.description}
        </p>
      ) : (
        <p className="mb-6 text-small text-tertiary">{t('taskDetail.noDescription')}</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onEdit}>
          {t('taskDetail.edit')}
          <IconForward className="size-4" />
        </Button>
        <div className="flex items-center gap-2 px-2">
          <Checkbox
            id={TOGGLE_ID}
            checked={task.completed}
            disabled={busy}
            onCheckedChange={onToggle}
          />
          <Label htmlFor={TOGGLE_ID} className="mb-0 cursor-pointer text-small font-alt">
            {toggleLabel}
          </Label>
        </div>
        <Button variant="danger" onClick={onDelete} disabled={busy}>
          {t('task.delete')}
        </Button>
      </div>
    </Card>
  );
};
