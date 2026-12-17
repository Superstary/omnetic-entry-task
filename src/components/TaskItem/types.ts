import type {Task} from '@/api/generated/model';

export type TaskActions = {
  onOpen: (task: Task) => void;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export type TaskItemProps = TaskActions & {
  task: Task;
  /** A request of the task runs: it cannot be toggled or deleted again until it ends. */
  busy?: boolean;
};
