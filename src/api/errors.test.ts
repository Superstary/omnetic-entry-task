import i18n from '@/i18n/i18n';
import {ApiError} from '@/api/fetcher';
import {problem} from '@/test/api';
import {t} from '@/test/i18n';
import {errorMessage, errorStatus, fieldErrorMessage, getFieldErrors, getProblem} from './errors';

const networkError = new TypeError('Failed to fetch');
const blankTitle = {field: 'title', code: 'IS_BLANK', message: 'This value should not be blank.'};
const tooShort = {field: 'password', code: 'TOO_SHORT', message: 'This value is too short.'};

test('getProblem accepts only an ApiError with a problem body', () => {
  const validation = problem(422, 'VALIDATION_FAILED');

  expect(getProblem(new ApiError(422, validation))).toEqual(validation);
  expect(getProblem(new ApiError(502, '<html>Bad gateway</html>'))).toBeUndefined();
  expect(getProblem(networkError)).toBeUndefined();
});

test('errorStatus reads the status of an ApiError only', () => {
  expect(errorStatus(new ApiError(404, problem(404, 'TASK_NOT_FOUND')))).toBe(404);
  expect(errorStatus(networkError)).toBeUndefined();
});

test('getFieldErrors returns the field errors or an empty list', () => {
  const withFields = new ApiError(422, problem(422, 'VALIDATION_FAILED', [blankTitle]));

  expect(getFieldErrors(withFields)).toEqual([blankTitle]);
  expect(getFieldErrors(new ApiError(500, problem(500, 'INTERNAL_ERROR')))).toEqual([]);
  expect(getFieldErrors(networkError)).toEqual([]);
});

test('errorMessage picks the text by the problem code', () => {
  const invalid = new ApiError(401, problem(401, 'INVALID_CREDENTIALS'));

  expect(errorMessage(invalid, i18n.t)).toBe(t('error.code.INVALID_CREDENTIALS'));
});

test('errorMessage falls back to a generic text for unknown codes and other bodies', () => {
  expect(errorMessage(new ApiError(500, problem(500, 'INTERNAL_ERROR')), i18n.t)).toBe(
    t('error.generic')
  );
  expect(errorMessage(new ApiError(502, '<html>Bad gateway</html>'), i18n.t)).toBe(
    t('error.generic')
  );
});

test('errorMessage tells a network failure apart from a server error', () => {
  expect(errorMessage(networkError, i18n.t)).toBe(t('error.network'));
});

test('fieldErrorMessage translates known codes and keeps the backend text otherwise', () => {
  expect(fieldErrorMessage(blankTitle, i18n.t)).toBe(t('error.field.IS_BLANK'));
  expect(fieldErrorMessage(tooShort, i18n.t)).toBe(tooShort.message);
});
