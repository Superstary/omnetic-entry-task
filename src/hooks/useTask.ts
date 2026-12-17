import {useQueryClient} from '@tanstack/react-query';
import {getListTasksQueryKey, useGetTask} from '@/api/generated/tasks/tasks';

/**
 * Coming from the list, the task the list already has shows at once instead of a spinner, while the
 * request makes sure it is up to date. The edit page waits for the request (see EditTaskPage).
 */
export const useTask = (key: string) => {
  const queryClient = useQueryClient();

  const placeholderData = () =>
    queryClient.getQueryData(getListTasksQueryKey())?.find((task) => task.key === key);

  return useGetTask(key, {query: {placeholderData}});
};
