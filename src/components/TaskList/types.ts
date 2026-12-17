import type {Task} from '@/api/generated/model';
import type {TaskActions} from '@/components/TaskItem/types';

export type TaskListProps = TaskActions & {
  tasks: Task[];
  /** Keys of the tasks whose request runs (see TaskItem `busy`). */
  busyKeys?: readonly string[];
};

export type TaskSectionProps = TaskActions & {
  title: string;
  tasks: Task[];
  busyKeys?: readonly string[];
};
