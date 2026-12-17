import {toast} from 'sonner';
import {errorMessage} from '@/api/errors';
import i18n from '@/i18n/i18n';

export const showErrorToast = (error: unknown): void => {
  toast.error(errorMessage(error, i18n.t));
};
