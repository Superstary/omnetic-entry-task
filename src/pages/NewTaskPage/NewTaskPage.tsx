import {useQueryClient} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';
import {getListTasksQueryKey, useCreateTask} from '@/api/generated/tasks/tasks';
import {TaskForm} from '@/components/TaskForm/TaskForm';
import {TaskHeader} from '@/components/TaskHeader/TaskHeader';
import {Card} from '@/components/ui/Card';
import type {TaskValues} from '@/schemas/task';
import {routes} from '@/routes';
import {EMPTY_TASK} from './constants';

const NewTaskPage = () => {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const create = useCreateTask();

  const goBack = () => navigate(routes.tasks);
  const handleSubmit = async (values: TaskValues) => {
    await create.mutateAsync({data: values});
    // Reloaded before leaving, so the list shows the change at once.
    await queryClient.invalidateQueries({queryKey: getListTasksQueryKey(), refetchType: 'all'});
    goBack();
  };

  return (
    <Card>
      <TaskHeader heading={t('taskForm.newHeading')} onBack={goBack} />
      <TaskForm mode="create" defaultValues={EMPTY_TASK} onBack={goBack} onSubmit={handleSubmit} />
    </Card>
  );
};

export default NewTaskPage;
