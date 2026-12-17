import type {TFunction} from 'i18next';
import type {FieldValues, Path, UseFormSetError} from 'react-hook-form';
import {toast} from 'sonner';
import {showErrorToast} from '@/api/errorToast';
import {fieldErrorMessage, getFieldErrors} from '@/api/errors';

/**
 * Shows a failed API call of a form submit. Field errors go to the form fields (React Hook Form
 * `setError`); everything else is a toast: a general error, or a field error of a field the form
 * does not have.
 */
export function showApiErrors<TValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TValues>,
  fields: readonly Path<TValues>[],
  t: TFunction
): void {
  const fieldErrors = getFieldErrors(error);
  if (fieldErrors.length === 0) {
    showErrorToast(error);
    return;
  }

  let focused = false;
  for (const fieldError of fieldErrors) {
    const message = fieldErrorMessage(fieldError, t);
    const field = fields.find((name) => name === fieldError.field);
    if (field) {
      setError(field, {type: 'server', message}, {shouldFocus: !focused});
      focused = true;
    } else {
      toast.error(message);
    }
  }
}
