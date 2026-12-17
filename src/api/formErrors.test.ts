import {toast} from 'sonner';
import i18n from '@/i18n/i18n';
import {ApiError} from '@/api/fetcher';
import type {FieldError} from '@/api/generated/model';
import {problem} from '@/test/api';
import {t} from '@/test/i18n';
import {showApiErrors} from './formErrors';

jest.mock('sonner', () => ({toast: {error: jest.fn()}}));

const fields = ['title', 'description'] as const;
const validation = (errors: FieldError[]) =>
  new ApiError(422, problem(422, 'VALIDATION_FAILED', errors));

const blankTitle = {field: 'title', code: 'IS_BLANK', message: 'This value should not be blank.'};
const longDescription = {field: 'description', code: 'TOO_LONG', message: 'Too long.'};
const unknownField = {field: 'completed', code: 'INVALID', message: 'Not a boolean.'};

beforeEach(() => jest.clearAllMocks());

test('puts field errors on the form fields and focuses the first one, without a toast', () => {
  const setError = jest.fn();

  showApiErrors(validation([blankTitle, longDescription]), setError, fields, i18n.t);

  expect(setError).toHaveBeenCalledWith(
    'title',
    {type: 'server', message: t('error.field.IS_BLANK')},
    {shouldFocus: true}
  );
  expect(setError).toHaveBeenCalledWith(
    'description',
    {type: 'server', message: longDescription.message},
    {shouldFocus: false}
  );
  expect(toast.error).not.toHaveBeenCalled();
});

test('shows a field error of a field the form does not have as a toast', () => {
  const setError = jest.fn();

  showApiErrors(validation([unknownField]), setError, fields, i18n.t);

  expect(setError).not.toHaveBeenCalled();
  expect(toast.error).toHaveBeenCalledWith(unknownField.message);
});

test('shows a general error as a toast', () => {
  const setError = jest.fn();

  showApiErrors(new TypeError('Failed to fetch'), setError, fields, i18n.t);

  expect(setError).not.toHaveBeenCalled();
  expect(toast.error).toHaveBeenCalledWith(t('error.network'));
});
