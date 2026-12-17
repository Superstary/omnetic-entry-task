import {toast} from 'sonner';
import type {Task} from '@/api/generated/model';
import i18n from '@/i18n/i18n';

export const showTaskDeletedToast = (key: string): void => {
  toast.success(i18n.t('task.deleted', {key}));
};

export const showTaskSavedToast = (key: string): void => {
  toast.success(i18n.t('task.saved', {key}));
};

export const showTaskToggledToast = (task: Task): void => {
  toast.success(
    i18n.t(task.completed ? 'task.markedCompleted' : 'task.markedIncomplete', {key: task.key})
  );
};
