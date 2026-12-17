import {useMutationState, useQueryClient} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {useNavigate, useOutletContext} from 'react-router';
import {showErrorToast} from '@/api/errorToast';
import {
  getDeleteTaskMutationKey,
  getGetTaskQueryKey,
  getListTasksQueryKey,
  getUpdateTaskMutationKey,
  useDeleteTask,
  useListTasks,
  useUpdateTask,
} from '@/api/generated/tasks/tasks';
import type {Task} from '@/api/generated/model';
import {showTaskDeletedToast, showTaskToggledToast} from '@/api/taskToasts';
import {ErrorState} from '@/components/ErrorState/ErrorState';
import {LoadingState} from '@/components/LoadingState/LoadingState';
import {TaskList} from '@/components/TaskList/TaskList';
import {TasksCard} from '@/components/TasksCard/TasksCard';
import type {AppOutletContext} from '@/layouts/AppLayout/types';
import {editTaskPath, routes, taskDetailPath} from '@/routes';

const TASK_MUTATION_KEYS = [getUpdateTaskMutationKey()[0], getDeleteTaskMutationKey()[0]];

const TasksPage = () => {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {user} = useOutletContext<AppOutletContext>();
  const tasks = useListTasks();

  const refreshList = () => queryClient.invalidateQueries({queryKey: getListTasksQueryKey()});

  const update = useUpdateTask({
    mutation: {
      onSuccess: (updated) => {
        showTaskToggledToast(updated);
        return refreshList();
      },
      onError: showErrorToast,
    },
  });

  const remove = useDeleteTask({
    mutation: {
      onSuccess: (_data, {key}) => {
        queryClient.removeQueries({queryKey: getGetTaskQueryKey(key)});
        showTaskDeletedToast(key);
        return refreshList();
      },
      onError: showErrorToast,
    },
  });

  // Every running request, not only the last one: toggling A and then B keeps A busy.
  const busyKeys = useMutationState({
    filters: {
      status: 'pending',
      predicate: ({options}) => TASK_MUTATION_KEYS.some((key) => key === options.mutationKey?.[0]),
    },
    select: ({state}) => (state.variables as {key: string}).key,
  });

  const toggleTask = (task: Task) =>
    update.mutate({key: task.key, data: {completed: !task.completed}});
  const deleteTask = (task: Task) => remove.mutate({key: task.key});
  const openNewTask = () => navigate(routes.newTask);
  const openTask = (task: Task) => navigate(taskDetailPath(task.key));
  const editTask = (task: Task) => navigate(editTaskPath(task.key));
  const retry = () => tasks.refetch();

  return (
    <TasksCard username={user.username} onAdd={openNewTask}>
      {tasks.isPending && <LoadingState />}
      {tasks.isError && <ErrorState message={t('error.load')} onRetry={retry} />}
      {tasks.data && (
        <TaskList
          tasks={tasks.data}
          busyKeys={busyKeys}
          onToggle={toggleTask}
          onOpen={openTask}
          onEdit={editTask}
          onDelete={deleteTask}
        />
      )}
    </TasksCard>
  );
};

export default TasksPage;
