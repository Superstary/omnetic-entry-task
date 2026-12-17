import {useQueryClient} from '@tanstack/react-query';
import {useNavigate, useParams} from 'react-router';
import {getGetTaskQueryKey, getListTasksQueryKey, useUpdateTask} from '@/api/generated/tasks/tasks';
import {showTaskSavedToast} from '@/api/taskToasts';
import {TaskForm} from '@/components/TaskForm/TaskForm';
import {TaskHeader} from '@/components/TaskHeader/TaskHeader';
import {Card} from '@/components/ui/Card';
import type {TaskValues} from '@/schemas/task';
import {TaskFallback} from '@/components/TaskFallback/TaskFallback';
import {useTask} from '@/hooks/useTask';
import {routes} from '@/routes';

const EditTaskPage = () => {
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const task = useTask(key);
  const update = useUpdateTask();

  const goBack = () => navigate(routes.tasks);
  const retry = () => task.refetch();
  const handleSubmit = async (values: TaskValues) => {
    await update.mutateAsync({key, data: values});
    // Reloaded before leaving, so the list shows the change at once.
    await Promise.all([
      queryClient.invalidateQueries({queryKey: getGetTaskQueryKey(key)}),
      queryClient.invalidateQueries({queryKey: getListTasksQueryKey(), refetchType: 'all'}),
    ]);
    showTaskSavedToast(key);
    goBack();
  };

  // The form reads its values only once, and the copy from the list may be older than the saved
  // task: saving it would overwrite newer data.
  if (!task.data || task.isPlaceholderData) {
    return (
      <Card>
        <TaskFallback taskKey={key} error={task.error} onRetry={retry} onBack={goBack} />
      </Card>
    );
  }

  const {key: taskKey, title, description} = task.data;

  return (
    <Card>
      <TaskHeader heading={title} taskKey={taskKey} onBack={goBack} />
      <TaskForm
        mode="edit"
        defaultValues={{title, description}}
        onBack={goBack}
        onSubmit={handleSubmit}
      />
    </Card>
  );
};

export default EditTaskPage;
