import {useTranslation} from 'react-i18next';
import IconMore from '@/assets/icons/icon-more.svg?react';
import {TaskKey} from '@/components/TaskKey/TaskKey';
import {Button} from '@/components/ui/Button';
import {Checkbox} from '@/components/ui/Checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import {cn} from '@/lib/utils';
import type {TaskItemProps} from './types';

export const TaskItem = ({
  task,
  busy = false,
  onOpen,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) => {
  const {t} = useTranslation();

  const open = () => onOpen(task);
  const toggle = () => onToggle(task);
  const edit = () => onEdit(task);
  const remove = () => onDelete(task);

  const toggleLabel = t(task.completed ? 'task.markIncomplete' : 'task.complete');
  const titleClassName = cn(
    'cursor-pointer text-left text-small font-alt wrap-anywhere outline-none',
    'after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-brand/40',
    task.completed && 'text-tertiary'
  );

  return (
    <li className="relative flex items-start gap-3 py-3">
      <Checkbox
        className="relative z-10 mt-0.5"
        checked={task.completed}
        disabled={busy}
        onCheckedChange={toggle}
        aria-label={t('task.toggle', {title: task.title})}
      />

      <div className="min-w-0 flex-1">
        <button type="button" onClick={open} className={titleClassName}>
          {task.title}
          <TaskKey value={task.key} className="ml-2" />
        </button>
        {task.description && (
          <p className="mt-0.5 text-xs leading-normal text-tertiary wrap-anywhere">
            {task.description}
          </p>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="plain"
            size="compact"
            className="relative z-10"
            aria-label={t('task.more')}
          >
            <IconMore className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled={busy} onSelect={toggle}>
            {toggleLabel}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={edit}>{t('task.edit')}</DropdownMenuItem>
          <DropdownMenuItem variant="danger" disabled={busy} onSelect={remove}>
            {t('task.delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
};
