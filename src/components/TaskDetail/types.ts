import type {Task} from '@/api/generated/model';

export type TaskDetailProps = {
  task: Task;
  onBack: () => void;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
  /** A request of the task runs: it cannot be toggled or deleted again until it ends. */
  busy?: boolean;
};
