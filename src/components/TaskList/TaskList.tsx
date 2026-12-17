import {useTranslation} from 'react-i18next';
import emptyState from '@/assets/empty-state.svg';
import {TaskItem} from '@/components/TaskItem/TaskItem';
import type {TaskListProps, TaskSectionProps} from './types';

export const TaskList = ({tasks, ...actions}: TaskListProps) => {
  const {t} = useTranslation();
  const todo = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);

  return (
    <>
      {todo.length > 0 ? (
        <TaskSection title={t('tasks.todo')} tasks={todo} {...actions} />
      ) : (
        <div className="pt-2 pb-4 text-center">
          <img src={emptyState} alt="" className="mx-auto w-36" />
          <p className="mt-2 text-small font-h1">{t('tasks.empty.title')}</p>
          <p className="text-xs text-secondary">{t('tasks.empty.text')}</p>
        </div>
      )}

      {completed.length > 0 && (
        <TaskSection title={t('tasks.completed')} tasks={completed} {...actions} />
      )}
    </>
  );
};

const TaskSection = ({
  title,
  tasks,
  busyKeys = [],
  onOpen,
  onToggle,
  onEdit,
  onDelete,
}: TaskSectionProps) => (
  <section className="mt-6">
    <h2 className="border-b border-divider pb-2 text-small font-h2">{title}</h2>
    <ul>
      {tasks.map((task) => (
        <TaskItem
          key={task.key}
          task={task}
          busy={busyKeys.includes(task.key)}
          onOpen={onOpen}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  </section>
);
