import {useQueryClient} from '@tanstack/react-query';
import {useNavigate, useParams} from 'react-router';
import {showErrorToast} from '@/api/errorToast';
import {
  getGetTaskQueryKey,
  getListTasksQueryKey,
  useDeleteTask,
  useUpdateTask,
} from '@/api/generated/tasks/tasks';
import {showTaskDeletedToast, showTaskToggledToast} from '@/api/taskToasts';
import {TaskDetail} from '@/components/TaskDetail/TaskDetail';
import {TaskFallback} from '@/components/TaskFallback/TaskFallback';
import {Card} from '@/components/ui/Card';
import {useTask} from '@/hooks/useTask';
import {editTaskPath, routes} from '@/routes';

const TaskDetailPage = () => {
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const task = useTask(key);

  const goBack = () => navigate(routes.tasks);
  const refreshList = () =>
    queryClient.invalidateQueries({queryKey: getListTasksQueryKey(), refetchType: 'all'});

  const update = useUpdateTask({
    mutation: {
      onSuccess: async (updated) => {
        showTaskToggledToast(updated);
        await Promise.all([
          queryClient.invalidateQueries({queryKey: getGetTaskQueryKey(key)}),
          refreshList(),
        ]);
      },
      onError: showErrorToast,
    },
  });

  const remove = useDeleteTask({
    mutation: {
      onSuccess: async () => {
        await refreshList();
        showTaskDeletedToast(key);
        goBack();
        queryClient.removeQueries({queryKey: getGetTaskQueryKey(key)});
      },
      onError: showErrorToast,
    },
  });

  const openEdit = () => navigate(editTaskPath(key));
  const deleteTask = () => remove.mutate({key});
  const retry = () => task.refetch();

  if (!task.data) {
    return (
      <Card>
        <TaskFallback taskKey={key} error={task.error} onRetry={retry} onBack={goBack} />
      </Card>
    );
  }

  const toggle = () => update.mutate({key, data: {completed: !task.data.completed}});

  return (
    <TaskDetail
      task={task.data}
      onBack={goBack}
      onEdit={openEdit}
      onToggle={toggle}
      onDelete={deleteTask}
      busy={update.isPending || remove.isPending}
    />
  );
};

export default TaskDetailPage;
